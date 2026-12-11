---
title: Backups
description: Configure and manage backups for Weaviate instances with cloud storage integration.
image: og/docs/configuration.jpg
# tags: ['configuration', 'backups']
---

import SkipLink from '/src/components/SkipValidationLink'
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyCode from '!!raw-loader!/_includes/code/howto/configure.backups.py';
import TSCodeBackup from '!!raw-loader!/_includes/code/howto/configure.backups.backup.ts';
import TSCodeRestore from '!!raw-loader!/_includes/code/howto/configure.backups.restore.ts';
import TSCodeStatus from '!!raw-loader!/_includes/code/howto/configure.backups.status.ts';
import GoV5Code from '!!raw-loader!/_includes/code/howto/go/docs/deploy/backups_test.go';
import BackupGoV6Code from '!!raw-loader!/_includes/code/go-v6/backup_test.go';
import JavaCode from '!!raw-loader!/_includes/code/java-v6/src/test/java/BackupsTest.java';
import CurlCode from '!!raw-loader!/_includes/code/howto/configure.backups.sh';

Weaviate's Backup feature is designed to work natively with cloud technology. Most notably, it allows:

* Seamless integration with widely-used cloud blob storage, such as AWS S3, GCS, or Azure Storage
* Backup and Restore between different storage providers
* Single-command backup and restore
* Choice of backing up an entire instance, or selected collections only
* [Incremental backups](#incremental-backups) that only store changed data, reducing backup and speeding up backup times
* Easy migration to new environments

:::caution Important backup considerations

- **Version Requirements**: If you are running Weaviate `v1.23.12` or older, you must [update](/deploy/migration/index.md) to `v1.23.13` or higher before restoring a backup to prevent data corruption.
- **[Multi-tenancy](/weaviate/concepts/data.md#multi-tenancy) limitations**: Backups include both `active` (HOT) and `inactive` (COLD) tenants. Inactive tenants are backed up directly from disk without activation. `Offloaded` (FROZEN) tenants are still skipped since they have no local data. Inactive tenant support was added in `v1.37.0`, and backported to `v1.35.17` and `v1.36.10`. In earlier releases only active tenants are included, so be sure to [activate](/weaviate/manage-collections/multi-tenancy.mdx#manage-tenant-states) any required tenants before creating a backup.
- **Hard links required**: From `v1.41`, Weaviate refuses a backup if the filesystem of the node's data directory does not support hard links. Clusters whose nodes mix filesystems are not supported.
:::

Backup and restore work on whole collections. You cannot select a tenant or a shard. A multi-tenant collection is backed up and restored with all its tenants. To copy a single tenant to another collection or instance, use one of these options:

- Read the tenant's objects with the [cursor API](/weaviate/manage-objects/read-all-objects.mdx#read-all-objects---multi-tenant-collections) and import them into the target.
- [Export the collection](./export.md) and use that tenant's files. Weaviate has no API to import the exported files.

<details>
  <summary>What a backup covers</summary>

A backup is taken at instance or collection granularity. Tenants are not a backup unit in either direction.

| Scope | In the backup | Restorable on its own |
| --- | --- | --- |
| Whole instance | Yes. This is the default when you set neither `include` nor `exclude`. | Yes. |
| A collection | Yes. Name it in `include`, or leave it out of `exclude`. | Yes. On restore, `include` and `exclude` select from the collections the backup contains. |
| A tenant | Yes, as part of its collection. Since `v1.37`, both `active` (HOT) and `inactive` (COLD) tenants are included. `offloaded` (FROZEN) tenants are skipped, because they hold no local data. | **No.** There is no tenant-level restore. Restoring brings back the whole collection with all its tenants. If you need to restore one tenant at a time, give each tenant its own collection. |
| RBAC roles and users | Yes, captured alongside the collections. To narrow what is captured, see [Roles and users in a backup](#roles-and-users-in-a-backup). | Not by default. See [Restore roles and users](#restore-roles-and-users). |

</details>

## Backup Quickstart

This quickstart demonstrates using backups in Weaviate using the local filesystem as a backup provider, which is suitable for development and testing environments.

### 1. Configure Weaviate

Add these environment variables to your Weaviate configuration (e.g. Docker or Kubernetes configuration file):

```yaml
# Enable the filesystem backup module
ENABLE_MODULES=backup-filesystem

# Set backup location (e.g. within a Docker container or on a Kubernetes pod)
BACKUP_FILESYSTEM_PATH=/var/lib/weaviate/backups
```

### 2. Start a backup

Restart Weaviate to apply the new configuration. Then, you are ready to start a backup:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START CreateBackup"
      endMarker="# END CreateBackup"
      language="py"
    />
  </TabItem>

  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeBackup}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="ts"
    />
  </TabItem>


  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="go6"
    />
  </TabItem>


  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START CreateBackup"
      endMarker="# END CreateBackup"
      language="bash"
    />
  </TabItem>
</Tabs>

That's all there is to getting started with backups in Weaviate. The backup will be stored in the specified location on the local filesystem.

You can also:
- [Restore the backup](#restore-backup) to a Weaviate instance
- [Check the status](#asynchronous-status-checking) of the backup (if you did not wait for completion)
- [Cancel the backup](#cancel-backup) if needed

Note that local backups are not suitable for production environments. For production, use a cloud provider like S3, GCS, or Azure Storage.

The following sections provide more details on how to configure and use backups in Weaviate.

## Configuration

Weaviate supports four backup storage options:

| Provider | Module Name | Best For | Multi-Node Support |
|----------|------------|-----------|-------------------|
| AWS S3 | `backup-s3` | Production deployments, AWS environments | Yes |
| Google Cloud Storage | `backup-gcs` | Production deployments, GCP environments | Yes |
| Azure Storage | `backup-azure` | Production deployments, Azure environments | Yes |
| Local Filesystem | `backup-filesystem` | Development, testing, single-node setups | No |

To use any provider:
1. Enable the module
    - Add the module name to the `ENABLE_MODULES` environment variable
    - On Weaviate Cloud instances, a relevant default module is enabled
2. Configure the required modules
    - Option 1: Set the necessary environment variables
    - Option 2 (Kubernetes): Configure the [Helm chart values](#kubernetes-configuration)

Note multiple providers can be enabled simultaneously.

### S3 (AWS or S3-compatible)

- Works with Amazon S3 and S3-compatible object stores (for example, MinIO)
- Supports multi-node deployments
- Recommended for production use

To configure `backup-s3`, you need to enable the module and provide the necessary configuration.

#### Enable module

Add `backup-s3` to the `ENABLE_MODULES` environment variable. For example, to enable the S3 module along with the `text2vec-cohere` module, set:

```
ENABLE_MODULES=backup-s3,text2vec-cohere
```

#### S3 configuration (vendor-agnostic)

This configuration applies to any S3-compatible backend.

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_S3_BUCKET` | yes | The name of the S3 bucket for all backups. |
| `BACKUP_S3_PATH` | no | The root path inside your bucket that all your backups will be copied into and retrieved from. <br/><br/>Optional, defaults to `""` which means that the backups will be stored in the bucket root instead of a sub-folder. |
| `BACKUP_S3_ENDPOINT` | no | The S3 endpoint host to use, optionally including a port. Do not include an `http://` or `https://` scheme; TLS is controlled by `BACKUP_S3_USE_SSL`. If the value includes a scheme, the `backup-s3` module fails to initialize and Weaviate does not start. <br/><br/>Optional, defaults to `"s3.amazonaws.com"`. |
| `BACKUP_S3_USE_SSL` | no | Whether the connection should be secured with SSL/TLS. <br/><br/>Only the exact value `false` (in any capitalization) disables TLS. Any other value — including `0`, `off`, `no`, or a typo — leaves TLS enabled. <br/><br/>Optional, defaults to `"true"`. |
| `BACKUP_SKIP_ACCESS_CHECK` | no | Skip the write-and-delete probe that Weaviate runs against the bucket before each backup. Useful for least-privilege credentials that can write objects but cannot delete them. <br/><br/>Optional, defaults to `false`. See [Skip the storage access check](#skip-the-storage-access-check). |

#### S3 authentication

For Amazon S3, provide Weaviate with authentication details. You can choose between AWS IAM/ARN-based authentication or access-key authentication. For S3-compatible object stores, use access-key authentication.

The `backup-s3` module resolves credentials with its own logic rather than the AWS shared configuration chain. Profiles in `~/.aws/credentials` and the `AWS_PROFILE` variable are not read. Credentials are resolved in this order:

1. An external authentication broker, if `BACKUP_S3_AUTH_PROXY_ENDPOINT` is set. This advanced option takes precedence over everything else, including access keys.
1. The access key and secret access key, if both are set in Weaviate's environment.
1. AWS IAM (an IRSA or EC2 instance role), used only when no access key and secret access key are set.

:::caution Access keys shadow an attached IAM role
If both `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are present in Weaviate's environment, Weaviate uses them and never contacts IAM — even when an instance role is correctly attached. Stale or leftover keys therefore take priority over the role, silently. Unset both variables to authenticate with IAM.
:::

##### Option 1: With AWS IAM and ARN roles

Weaviate uses AWS IAM only when no access key and secret access key are set in its environment. No additional variables are required; the module uses the IRSA or EC2 instance role attached to the workload.

##### Option 2: With access key and secret access key

These environment variables are named for AWS, but they also apply to S3-compatible object stores that issue access-key credentials. Both the key and the secret must be set; if only one is present, Weaviate falls back to IAM.

| Environment variable | Description |
| --- | --- |
| `AWS_ACCESS_KEY_ID` | The id of the AWS access key for the desired account. The legacy name `AWS_ACCESS_KEY` is also accepted. |
| `AWS_SECRET_ACCESS_KEY` | The secret AWS access key for the desired account. The legacy name `AWS_SECRET_KEY` is also accepted. |
| `AWS_REGION` | Optional for Amazon S3. Set it for S3-compatible object stores, some of which require a specific region value. If not provided, the module will try to parse `AWS_DEFAULT_REGION`. |

#### S3-compatible endpoints

To use an S3-compatible object store, set `BACKUP_S3_ENDPOINT` to the provider's S3 endpoint host, optionally including a port, and authenticate with `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. Set `AWS_REGION` if your provider requires one.

```bash
BACKUP_S3_BUCKET=weaviate-backups
BACKUP_S3_ENDPOINT=your-s3-endpoint.example.com   # host[:port], no scheme
BACKUP_S3_USE_SSL=true
AWS_ACCESS_KEY_ID=<your-access-key-id>
AWS_SECRET_ACCESS_KEY=<your-secret-access-key>
# Optional: set if your provider requires a region.
# AWS_REGION=<your-region>
```

### GCS (Google Cloud Storage)

- Works with Google Cloud Storage
- Supports multi-node deployments
- Recommended for production use

To configure `backup-gcs`, you need to enable the module and provide the necessary configuration.

#### Enable module

Add `backup-gcs` to the `ENABLE_MODULES` environment variable. For example, to enable the S3 module along with the `text2vec-cohere` module, set:

```
ENABLE_MODULES=backup-gcs,text2vec-cohere
```

#### GCS bucket-related variables

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_GCS_BUCKET` | yes | The name of the GCS bucket for all backups. |
| `BACKUP_GCS_USE_AUTH` | no | Whether or not credentials will be used for authentication. Defaults to `true`. A case for `false` would be for use with a local GCS emulator. |
| `BACKUP_GCS_PATH` | no | The root path inside your bucket that all your backups will be copied into and retrieved from. <br/><br/>Optional, defaults to `""` which means that the backups will be stored in the bucket root instead of a sub-folder. |
| `GCS_MODULE_TRANSPORT` | no | The API the module uses to talk to GCS: `grpc` or `http`. Applies to both backups and exports. A local GCS emulator that serves only the JSON API needs `http`. <br/><br/>Added in `v1.38.10` and `v1.39.1`. Changed in `v1.40`: the default is now `grpc`. |
| `GCS_MODULE_GRPC_CONN_POOL` | no | The number of gRPC channels each GCS client opens when the transport is `grpc`. An integer from `1` to `64`. Defaults to `4`. <br/><br/>Added in `v1.38.10` and `v1.39.1`. |

#### Google Application Default Credentials

The `backup-gcs` module follows the Google [Application Default Credentials](https://cloud.google.com/docs/authentication/application-default-credentials) best-practices. This means that credentials can be discovered through the environment, through a local Google Cloud CLI setup, or through an attached service account.

This makes it easy to use the same module in different setups. For example, you can use the environment-based approach in production, and the CLI-based approach on your local machine. This way you can easily pull a backup that was created in a remote environment to your local system. This can be helpful in debugging an issue, for example.

#### Environment-based Configuration

| Environment variable | Example value | Description |
| --- | --- | --- |
| `GOOGLE_APPLICATION_CREDENTIALS` | `/your/google/credentials.json` | The path to the secret GCP service account or workload identity file. |
| `GCP_PROJECT` | `my-gcp-project` | Optional. If you use a service account with `GOOGLE_APPLICATION_CREDENTIALS` the service account will already contain a Google project. You can use this variable to explicitly set a project if you are using user credentials which may have access to more than one project. |

### Azure Storage

- Works with Microsoft Azure Storage
- Supports multi-node deployments
- Recommended for production use

To configure `backup-azure`, you need to enable the module and provide the necessary configuration.

#### Enable module

Add `backup-azure` to the `ENABLE_MODULES` environment variable. For example, to enable the Azure module along with the `text2vec-cohere` module, set:

```
ENABLE_MODULES=backup-azure,text2vec-cohere
```

In addition to enabling the module, you need to configure it using environment variables. There are container-related variables, as well as credential-related variables.

#### Azure container-related variables

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_AZURE_CONTAINER` | yes | The name of the Azure container for all backups. |
| `BACKUP_AZURE_PATH` | no | The root path inside your container that all your backups will be copied into and retrieved from. <br/><br/>Optional, defaults to `""` which means that the backups will be stored in the container root instead of a sub-folder. |

#### Azure Credentials

There are two different ways to authenticate against Azure with `backup-azure`. You can use either:

1. An Azure Storage connection string, or
1. An Azure Storage account name and key.

Both options can be implemented using environment variables as follows:

| Environment variable | Required | Description |
| --- | --- | --- |
| `AZURE_STORAGE_CONNECTION_STRING` | yes (*see note) | A string that includes the authorization information required ([Azure documentation](https://learn.microsoft.com/en-us/azure/storage/common/storage-configure-connection-string)). <br/><br/> This variable is checked and used first before `AZURE_STORAGE_ACCOUNT`. |
| `AZURE_STORAGE_ACCOUNT` | yes (*see note) | The name of your Azure Storage account. |
| `AZURE_STORAGE_KEY` | no | An access key for your Azure Storage account. <br/><br/>For anonymous access, specify `""`. |

If both of `AZURE_STORAGE_CONNECTION_STRING` and `AZURE_STORAGE_ACCOUNT` are provided, Weaviate will use `AZURE_STORAGE_CONNECTION_STRING` to authenticate.

:::note At least one credential option is required
At least one of `AZURE_STORAGE_CONNECTION_STRING` or `AZURE_STORAGE_ACCOUNT` must be present.
:::

#### Azure block size and Concurrency

| Environment variable | Required | Default | Description |
| --- | --- | --- | --- |
| `AZURE_BLOCK_SIZE` | no | `41943040` (40MB) | The Azure block size (in bytes) |
| `AZURE_CONCURRENCY` | no | `1` | Upload concurrency |

:::note
You can also use `X-Azure-Block-Size` and `X-Azure-Concurrency` as a client header parameter. If provided, they will override any environment variables.
:::

### Filesystem

- Works with the local filesystem and cloud providers
- Supports single-node deployments only
- Not recommended for production use

To configure `backup-filesystem`, you need to enable the module and provide the necessary configuration.

#### Enable module

Add `backup-filesystem` to the `ENABLE_MODULES` environment variable. For example, to enable the S3 module along with the `text2vec-cohere` module, set:

```
ENABLE_MODULES=backup-filesystem,text2vec-cohere
```

#### Backup Configuration

In addition to enabling the module, you need to configure it using environment variables:

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_FILESYSTEM_PATH` | yes | The root path that all your backups will be copied into and retrieved from |

### Other Backup Backends

If you are missing your desired backup module, you can open a feature request on the [Weaviate GitHub repository](https://github.com/weaviate/weaviate/issues). We are also open to community contributions for new backup modules.

## API

For REST API documentation, see the <SkipLink href="/weaviate/api/rest#tag/backups">Backups section</SkipLink>.

### Create Backup

Once the modules are enabled and the configuration is provided, you can start a backup on any running instance with a single request.

You can choose to include or exclude specific collections in the backup. If you do not specify any collections, all collections are included by default.

The `include` and `exclude` options are mutually exclusive. You can set none or exactly one of those.

Every backup needs an `id`. It can contain only lowercase letters, numbers, `_` and `-`. An `id` cannot be reused once a backup with that `id` exists in the backend, whatever the status of that backup.

#### Wildcard matching

:::info Added in `v1.36.0`
:::

The `include` and `exclude` options support wildcard patterns to match multiple collections at once. Wildcard matching is **case sensitive**.

The `*` character matches any sequence of characters. For example, `Article*` matches `Article`, `ArticleV1`, and `ArticleV2`, but not `article` or `Publication`.

##### Available request properties

| name | type | required | default | description |
| ---- | ---- | ---- | ---- |---- |
| `id` | string | yes | - | The backup identifier. Only lowercase letters, numbers, `_` and `-` are allowed. |
| `include` | array | no | - | The collections to back up. Cannot be used together with `exclude`. |
| `exclude` | array | no | - | The collections to leave out. Cannot be used together with `include`. |
| `includeRoles` | array | no | All roles | The RBAC roles to capture. See [Roles and users in a backup](#roles-and-users-in-a-backup). Added in `v1.40`, backported to `v1.38.10` and `v1.39.1`. |
| `includeUsers` | array | no | All database users | The database users to capture. See [Roles and users in a backup](#roles-and-users-in-a-backup). Added in `v1.39`, backported to `v1.38.3`. |
| `incremental_base_backup_id` | string | no | `None` | The ID of a previous backup to use as the base for an [incremental backup](#incremental-backups). Files unchanged since the base backup are stored as references rather than copied. Introduced in Weaviate `v1.37`. |
| `config` | object | no | - | Backup settings. See the next table. |

##### Available `config` object properties

| name | type | required | default | description |
| ---- | ---- | ---- | ---- |---- |
| `CPUPercentage`   | number | no | `50%` | An optional integer to set the desired CPU core utilization ranging from 1%-80%. |
| `ChunkSize`       | number | no | - | **Deprecated. This option has no effect.** Weaviate ignores any value sent here, so it neither sets nor caps the chunk size. Chunk sizing is now controlled by the [`BACKUP_CHUNK_TARGET_SIZE`](#chunking-and-file-splitting) environment variable, which replaced it. |
| `CompressionLevel`| string | no | `DefaultCompression` | An optional [compression level](#compression-levels) to be used. |
| `Bucket`          | string | no | The backend's configured bucket | An optional bucket, container or volume name that overrides the one configured for the backup backend. |
| `Path`            | string | no | `""` | An optional string to manually set the backup location. If not provided, the backup will be stored in the default location. Introduced in Weaviate `v1.27.2`. |
| `dedupeReplicas`  | boolean | no | `false` | Back up in-sync replicas of a shard once instead of once per replica. See [Deduplicated backups](#deduplicated-backups). Added in `v1.40`. |
| `dedupeConvergenceTimeoutSeconds` | integer | no | [`BACKUP_DEDUPE_CONVERGENCE_TIMEOUT`](./env-vars/index.md#BACKUP_DEDUPE_CONVERGENCE_TIMEOUT) (`15s`) | How long, in seconds, to wait for the replicas to agree. Allowed values are 1 to 600. Used only with `dedupeReplicas`. See [Deduplicated backups](#deduplicated-backups). Added in `v1.40`. |

The `config` object also accepts an `Endpoint` property, on both backup and restore. Weaviate does not use it. Set the endpoint in the backend's environment variables, such as `BACKUP_S3_ENDPOINT`.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START CreateBackup"
      endMarker="# END CreateBackup"
      language="py"
    />
  </TabItem>

  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeBackup}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="ts"
    />
  </TabItem>


  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="go6"
    />
  </TabItem>

  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START CreateBackup"
      endMarker="// END CreateBackup"
      language="java"
    />
  </TabItem>


  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START CreateBackup"
      endMarker="# END CreateBackup"
      language="bash"
    />
  </TabItem>
</Tabs>


While you are waiting for a backup to complete, [Weaviate stays available](#read--write-requests-while-a-backup-is-running).

#### Roles and users in a backup

By default, a backup captures all RBAC roles with their role assignments, and all database users. `includeRoles` and `includeUsers` narrow what is captured:

- If the property is omitted, everything is captured.
- An empty list captures no roles or users. Before `v1.39.9`, an empty list also captures everything.
  - An empty `includeRoles` list still keeps the `admin` and `viewer` role assignments of the users the backup captures.
- Names and wildcards (`*` and `?`) select the matching roles or users. A name that does not exist is rejected.
- Built-in roles cannot be selected by name, and wildcards do not match them.

Database users are captured with the hashes of their API keys. Users defined in environment variables are not part of a backup.

Roles and users in a backup are not restored by default. See [Restore roles and users](#restore-roles-and-users).

#### Compression levels

:::info `zstd` compression availability
`zstd` compression is only available in Weaviate in `v1.35.0`, `v1.34.1`, `v1.33.6` and `v1.32.18` or higher.
:::

Where [`zstd` compression](https://github.com/facebook/zstd) is available, choose one of: `ZstdDefaultCompression`, `ZstdBestSpeed` and `ZstdBestCompression`.

Otherwise, choose one of the standard [gzip compression](https://pkg.go.dev/compress/gzip#pkg-constants) options: `DefaultCompression`, `BestSpeed` and `BestCompression`.

You can also explicitly disable compression by setting the level to `NoCompression`.

#### Asynchronous Status Checking

All client implementations have a "wait for completion" option which will poll the backup status in the background and only return once the backup has completed (successfully or unsuccessfully).

If you set the "wait for completion" option to false, you can also check the status yourself using the Backup Creation Status API.

```js
GET /v1/backups/{backend}/{backup_id}
```

#### Parameters

##### URL Parameters

| Name | Type | Required | Description |
| ---- | ---- | ---- | ---- |
| `backend` | string | yes | The name of the backup provider module without the `backup-` prefix, for example `s3`, `gcs`, or `filesystem`. |
| `backup_id` | string | yes | The user-provided backup identifier that was used when sending the request to create the backup. |

The response contains a `"status"` field. If the status is `SUCCESS`, the backup is complete. If the status is `FAILED`, an additional error is provided.

For an [incremental backup](#incremental-backups), the response also contains `incremental_base_backup_id`, the ID of the backup it was built on. As in the [list response](#list-backups), this field is introduced in Weaviate `v1.37.6` and is only returned to root users. The response to the create request itself never contains it, so read it from the status or list endpoint.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START StatusCreateBackup"
      endMarker="# END StatusCreateBackup"
      language="py"
    />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeStatus}
      startMarker="// START StatusCreateBackup"
      endMarker="// END StatusCreateBackup"
      language="ts"
    />
  </TabItem>


  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START StatusCreateBackup"
      endMarker="// END StatusCreateBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START StatusCreateBackup"
      endMarker="// END StatusCreateBackup"
      language="go6"
    />
  </TabItem>

  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START StatusCreateBackup"
      endMarker="// END StatusCreateBackup"
      language="java"
    />
  </TabItem>


  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START StatusCreateBackup"
      endMarker="# END StatusCreateBackup"
      language="bash"
    />
  </TabItem>
</Tabs>

### Incremental Backups

import IncBackupsStatus from '/_includes/incremental-backups-status.mdx';

<IncBackupsStatus/>

Incremental backups reduce backup size and duration by only storing data that has changed since a previous backup. Instead of copying all files again, an incremental backup references unchanged files from a base backup.

This can result in dramatically smaller backups and much faster backup times.

#### How it works

When creating a backup, Weaviate packs a shard's files into chunks. During an incremental backup, Weaviate compares each file against the base backup. Files that haven't changed are stored as pointers to the base backup rather than being copied again. On restore, Weaviate automatically fetches the referenced files from the base backup.

The base backup can itself be an incremental backup, so you can build a [chain of incremental backups](#chained-incremental-backups) that ends at a full backup. Weaviate walks the whole chain to find unchanged files, so every backup in the chain must remain available.

Only a file large enough to get a chunk of its own can be referenced individually, so the way Weaviate groups files into chunks determines how much an incremental backup can reuse. For how Weaviate decides which files get their own chunk, and the environment variables that control chunking, see [Chunking and file splitting](#chunking-and-file-splitting).

#### Create a full (base) backup

First, create a regular backup that will serve as the base:

<FilteredTextBlock
  text={PyCode}
  startMarker="# START CreateFullBackup"
  endMarker="# END CreateFullBackup"
  language="py"
/>

#### Create an incremental backup

To create an incremental backup, pass the `incremental_base_backup_id` parameter with the ID of the base backup.

Weaviate versions older than `v1.37` do not recognize `incremental_base_backup_id`. They ignore it and write a full backup without reporting an error.

<FilteredTextBlock
  text={PyCode}
  startMarker="# START CreateIncrementalBackup"
  endMarker="# END CreateIncrementalBackup"
  language="py"
/>

#### Chained incremental backups

You can chain incremental backups by using a previous incremental backup as the base. Weaviate will walk the chain back to the original full backup to find unchanged files.

<FilteredTextBlock
  text={PyCode}
  startMarker="# START CreateChainedIncrementalBackup"
  endMarker="# END CreateChainedIncrementalBackup"
  language="py"
/>

#### Restore an incremental backup

Restoring an incremental backup works the same as restoring any other backup. Weaviate automatically resolves the chain and fetches files from previous backups as needed.

<FilteredTextBlock
  text={PyCode}
  startMarker="# START RestoreIncrementalBackup"
  endMarker="# END RestoreIncrementalBackup"
  language="py"
/>

:::caution Keep base backups available

Base backups (and any intermediate incremental backups in a chain) must remain available for as long as you need to restore from any incremental backup that depends on them.

Unchanged files are restored from the base backup rather than from the incremental backup itself. Deleting a base backup therefore breaks every incremental backup built on it, directly or further along the chain.

:::

### List Backups

You can list the backups that are stored in a backup backend. The listing reports the status of each backup, the collections it holds, its size, and, for an incremental backup, the backup it was built on. This is how you inspect an existing [chain of incremental backups](#chained-incremental-backups) and confirm that every backup the chain depends on is still present.

```js
GET /v1/backups/{backend}
```

#### Parameters

##### URL Parameters

| Name | Type | Required | Description |
| ---- | ---- | ---- | ---- |
| `backend` | string | yes | The name of the backup provider module without the `backup-` prefix, for example `s3`, `gcs`, or `filesystem`. |

##### Query Parameters

| Name | Type | Required | Default | Description |
| ---- | ---- | ---- | ---- | ---- |
| `order` | string | no | `desc` | Sort the returned backups by start time, either `asc` (oldest first) or `desc` (newest first). |

##### Response fields

| name | type | description |
| ---- | ---- | ---- |
| `id` | string | The identifier of the backup. |
| `classes` | array | The collections the backup contains. |
| `status` | string | The status of the backup, such as `SUCCESS` or `FAILED`. |
| `startedAt` | date | When the backup started. |
| `completedAt` | date | When the backup finished, successfully or not. |
| `size` | number | The size of the backup in GiB, measured before compression. |
| `incremental_base_backup_id` | string | The identifier of the backup that this [incremental backup](#incremental-backups) was built on. Empty when the backup is a full backup. Only returned to root users, see below. Introduced in Weaviate `v1.37.6`. |

The listing only includes backups whose collections you are authorized to read. Backups you have no read access to are left out rather than causing an error.

:::caution One name, two different things

`incremental_base_backup_id` appears on both sides of the backup API, and the two are not interchangeable:

- On the **create** side it is an input that you supply. It names the backup that the new backup should build on, as described under [Create an incremental backup](#create-an-incremental-backup).
- On the **list** side it is a read-only output. It reports the backup that an already-created backup was built on, which is what lets you walk a chain back to its full base backup.

You cannot choose a base backup through the list API. The value it returns reflects a decision that was made when that backup was created.

:::

:::info The base backup identifier is only returned to root users

The list-side `incremental_base_backup_id` is treated as sensitive. Weaviate only fills it in when it has confirmed that the caller is a [root user](/docs/deploy/configuration/configuring-rbac.md). Any other caller receives an empty value for this field, even one with full backup permissions and even when the backup really is incremental. If you are auditing a backup chain and every entry comes back empty, check the identity you are connecting with before concluding that no incremental backups exist.

:::

<FilteredTextBlock
  text={PyCode}
  startMarker="# START ListBackups"
  endMarker="# END ListBackups"
  language="py"
/>

<details>
  <summary>Code output</summary>

```
base-backup BackupStatus.SUCCESS None
incremental-backup-1 BackupStatus.SUCCESS base-backup
incremental-backup-2 BackupStatus.SUCCESS incremental-backup-1
```

</details>

### Cancel Backup

An ongoing backup can be cancelled at any time. The backup process will be stopped, and the backup will be marked as `CANCELED`.

A backup that is interrupted by a node restart keeps its unfinished status (`STARTED`, `TRANSFERRING` or `TRANSFERRED`), unless [`ENABLE_CLEANUP_UNFINISHED_BACKUPS`](/deploy/configuration/env-vars/index.md#ENABLE_CLEANUP_UNFINISHED_BACKUPS) is set to `true`, which marks it `CANCELED` at startup.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START CancelBackup"
      endMarker="# END CancelBackup"
      language="py"
    />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeStatus}
      startMarker="// START CancelBackup"
      endMarker="// END CancelBackup"
      language="ts"
    />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START CancelBackup"
      endMarker="// END CancelBackup"
      language="java"
    />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START CancelBackup"
      endMarker="// END CancelBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START CancelBackup"
      endMarker="// END CancelBackup"
      language="go6"
    />
  </TabItem>
</Tabs>

This operation is particularly useful if you have started a backup by accident, or if you would like to stop a backup that is taking too long.

### Restore Backup

You can restore any backup to any machine as long as the number of nodes between source and target is identical. The node names must match too, unless you map them with `node_mapping`. The backup does not need to be created on the same instance. Once a backup backend is configured, you can restore a backup with a single request.

As with backup creation, the `include` and `exclude` options are mutually exclusive. You can set none or exactly one of those. In a restore operation, `include` and `exclude` are relative to the collections contained in the backup. The restore process is not aware of collections that existed on the source machine if they were not part of the backup.

A restore fails if any of the collections already exist on this instance. The restore request is still accepted. The failure appears in the [restore status](#asynchronous-status-checking-1) as `FAILED`, with an error that says the collection already exists.

##### Available restore request properties

| name | type | required | default | description |
| ---- | ---- | ---- | ---- |---- |
| `include` | array | no | - | The collections in the backup to restore. Cannot be used together with `exclude`. |
| `exclude` | array | no | - | The collections in the backup to leave out. Cannot be used together with `include`. |
| `node_mapping` | object | no | - | Maps node names stored in the backup to node names on the target, for example `{"node-old": "node-new"}`. Use it when the target nodes have different names. |
| `overwriteAlias` | boolean | no | `false` | If an [alias](/weaviate/config-refs/collections.mdx#collection-aliases) in the backup already exists on the target, the restore keeps the existing alias and does not restore that one. Set to `true` to replace the existing alias so that it points to the restored collection. Added in `v1.33`, backported to `v1.32.5`. |
| `config` | object | no | - | Restore settings. See the next table. |

:::caution Restoring backups from `v1.23.12` and older
If you are running Weaviate `v1.23.12` or older, first **[update Weaviate](/deploy/migration/index.md) to version 1.23.13** or higher before restoring a backup.
Versions prior to `v1.23.13` had a bug that could lead to data not being stored correctly from a backup of your data.
:::

##### Available `config` object properties

| name | type | required | default | description |
| ---- | ---- | ---- | ---- |---- |
| `cpuPercentage`   | number | no | `50%` | An optional integer to set the desired CPU core utilization ranging from 1%-80%. |
| `Bucket`          | string | Required if created in a custom bucket | The backend's configured bucket | An optional bucket, container or volume name to restore from. |
| `Path`            | string | Required if created at a custom path | `""` | An optional string to manually set the backup location. If not provided, the backup will be restored from the default location. Introduced in Weaviate `v1.27.2`. |
| `rolesOptions`            | string | no | `"noRestore"` | Whether to restore the RBAC roles and role assignments in the backup. `"noRestore"` leaves the target's roles unchanged. `"all"` replaces them. See [Restore roles and users](#restore-roles-and-users). Introduced in Weaviate `v1.32.0`. |
| `usersOptions`            | string | no | `"noRestore"` | Whether to restore the database users in the backup. `"noRestore"` leaves the target's users unchanged. `"all"` replaces them. See [Restore roles and users](#restore-roles-and-users). Introduced in Weaviate `v1.32.0`. |

##### Restore roles and users

With `rolesOptions` set to `"all"`, the restore replaces all roles and role assignments on the target with the ones in the backup. It keeps the built-in roles. With `usersOptions` set to `"all"`, the restore replaces all database users on the target with the ones in the backup. Restored database users keep their API keys.

- If `usersOptions` is `"noRestore"`, database users keep their target assignments to built-in roles and to roles that are in the backup. Assignments to other custom roles are removed with those roles.
- If the backup was created with an empty `includeUsers` list, it holds no users. The restore leaves the target's users unchanged.
- If the backup was created with an empty `includeRoles` list, it holds no custom roles. It keeps the `admin` and `viewer` assignments of the users it captures. With `rolesOptions` set to `"all"`, if any captured user holds `admin` or `viewer`, the restore deletes the target's custom roles and role assignments and applies those `admin` and `viewer` assignments. To keep the target's roles, set `rolesOptions` to `"noRestore"`, or also pass an empty `includeUsers` list when you create the backup.

:::warning Roles and users that exist only on the target are removed
With `"all"`, roles, role assignments and database users that are not in the backup are deleted from the target. Only the built-in roles are kept. This also happens when the restore of the collections fails.
:::

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RestoreBackup"
      endMarker="# END RestoreBackup"
      language="py"
    />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeRestore}
      startMarker="// START RestoreBackup"
      endMarker="// END RestoreBackup"
      language="ts"
    />
  </TabItem>


  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START RestoreBackup"
      endMarker="// END RestoreBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START RestoreBackup"
      endMarker="// END RestoreBackup"
      language="go6"
    />
  </TabItem>

  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START RestoreBackup"
      endMarker="// END RestoreBackup"
      language="java"
    />
  </TabItem>


  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START RestoreBackup"
      endMarker="# END RestoreBackup"
      language="bash"
    />
  </TabItem>
</Tabs>


#### Asynchronous Status Checking

All client implementations have a "wait for completion" option which will poll the restore status in the background and only return once the restore has completed (successfully or unsuccessfully).

If you set the "wait for completion" option to false, you can also check the status yourself using the Backup Restore Status API.

The response contains a `"status"` field. If the status is `SUCCESS`, the restore is complete. If the status is `FAILED`, an additional error is provided.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START StatusRestoreBackup"
      endMarker="# END StatusRestoreBackup"
      language="py"
    />
  </TabItem>

  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeStatus}
      startMarker="// START StatusRestoreBackup"
      endMarker="// END StatusRestoreBackup"
      language="ts"
    />
  </TabItem>


  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START StatusRestoreBackup"
      endMarker="// END StatusRestoreBackup"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={BackupGoV6Code}
      startMarker="// START StatusRestoreBackup"
      endMarker="// END StatusRestoreBackup"
      language="go6"
    />
  </TabItem>

  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START StatusRestoreBackup"
      endMarker="// END StatusRestoreBackup"
      language="java"
    />
  </TabItem>


  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START StatusRestoreBackup"
      endMarker="# END StatusRestoreBackup"
      language="bash"
    />
  </TabItem>
</Tabs>

### Cancel Restore

import CancelRestore from '/_includes/feature-notes/cancel-restore.mdx';

<CancelRestore/>

An ongoing restore operation can be cancelled before it reaches the `FINALIZING` phase. Cancellation is not possible once schema changes are being applied via Raft, as this could leave the cluster in an inconsistent state.

A restore goes through the following phases:

| Status | Meaning | Cancellable |
| --- | --- | --- |
| `STARTED` | Restore initiated, preparing to stage files | Yes |
| `TRANSFERRING` | Files being staged from object storage | Yes |
| `TRANSFERRED` | File staging complete on all nodes | Yes |
| `FINALIZING` | Schema changes in progress (Raft commits) | No |
| `SUCCESS` | Restore complete | N/A |
| `CANCELLING` | Cancellation claimed, aborting nodes | N/A |
| `CANCELED` | Restore was cancelled | N/A |

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START CancelRestore"
      endMarker="# END CancelRestore"
      language="py"
    />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
    <FilteredTextBlock
      text={TSCodeStatus}
      startMarker="// START CancelRestore"
      endMarker="// END CancelRestore"
      language="ts"
    />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START CancelRestore"
      endMarker="// END CancelRestore"
      language="java"
    />
  </TabItem>
  <TabItem value="curl" label="curl">
    <FilteredTextBlock
      text={CurlCode}
      startMarker="# START CancelRestore"
      endMarker="# END CancelRestore"
      language="bash"
    />
  </TabItem>
</Tabs>

## Deduplicated backups

import EnterpriseEdition from '/_includes/feature-notes/enterprise-edition.mdx';

:::info Added in `v1.40`
:::

<EnterpriseEdition/>

Deduplicated backups are an opt-in backup mode for replicated collections. When Weaviate can prove that a shard's replicas hold identical data, one replica uploads the shard instead of every replica. Backup storage for an in-sync collection drops from N times the data to 1 time, where N is the replication factor.

A shard is never left out of a backup. Any shard that cannot be proven in sync is archived by every replica, as before.

To use it, set `BACKUP_DEDUPE_ENABLED=true` and a license key on every node. Then set `dedupeReplicas: true` in the `config` of the backup create request. Only collections with [async replication](./async-rep.md) are deduplicated. Other collections are backed up as usual.

The request waits up to about 10 seconds plus `dedupeConvergenceTimeoutSeconds` for the replicas to agree. That value defaults to [`BACKUP_DEDUPE_CONVERGENCE_TIMEOUT`](./env-vars/index.md).

Restoring a deduplicated backup works like any other restore and never requires the feature to be enabled.

## Kubernetes configuration

When running Weaviate on Kubernetes, you can configure the backup provider using Helm chart values.

These values are available under the `backups` key in the `values.yaml` file. Refer to the inline documentation in the `values.yaml` file for more information.

<!-- TODO - update this page with proper Helm docs. -->

## Technical Considerations

### Read & Write requests while a backup is running

The backup process is designed to be minimally invasive to a running setup. Even on very large setups, where terabytes of data need to be copied, Weaviate stays available during backup. It even accepts write requests while a backup process is running. This sections explains how backups work under the hood and why Weaviate can safely accept writes while a backup is copied.

Weaviate uses a custom [LSM Store](/weaviate/concepts/storage.md#object-and-inverted-index-store) for its object store and inverted index. LSM stores are a hybrid of immutable disk segments and an in-memory structure called a memtable that accepts all writes (including updates and deletes). Most of the time, files on disk are immutable, there are only three situations where files are changed:

1. Anytime a memtable is flushed. This creates a new segment. Existing segments are not changed.
2. Any write into the memtable is also written into a Write-Ahead-Log (WAL). The WAL is only needed for disaster-recovery. Once a segment has been orderly flushed, the WAL can be discarded.
3. There is an async background process called Compaction that optimizes existing segments. It can merge two small segments into a single larger segment and remove redundant data as part of the process.

Weaviate's Backup implementation makes use of the above properties in the following ways:

1. Weaviate first flushes all active memtables to disk. This process takes in the 10s or 100s of milliseconds. Any pending write requests simply waits for a new memtable to be created without any failing requests or substantial delays.
2. Now that the memtables are flushed, there is a guarantee: All data that should be part of the backup is present in the existing disk segments. Any data that will be imported after the backup request ends up in new disk segments. The backup references a list of immutable files.
3. To prevent a compaction process from changing the files on disk while they are being copied, compactions are temporarily paused until all files have been copied. They are automatically resumed right after.

This way the backup process can guarantee that the files that are transferred to the remote backend are immutable (and thus safe to copy) even with new writes coming in. Even if it takes minutes or hours to backup a very large setup, Weaviate stays available without any user impact while the backup process is running.

It is not just safe - but even recommended - to create backups on live production instances while they are serving user requests.

### Async nature of the Backup API

The backup API is built in a way that no long-running network requests are required. The request to create a new backup returns immediately. It does some basic validation, then returns to the user. The backup is now in status `STARTED`. To get the status of a running backup you can poll the [status endpoint](#asynchronous-status-checking). This makes the backup itself resilient to network or client failures.

If you would like your application to wait for the background backup process to complete, you can use the "wait for completion" feature that is present in all language clients. The clients will poll the status endpoint in the background and block until the status is either `SUCCESS` or `FAILED`. This makes it easy to write simple synchronous backup scripts, even with the async nature of the API.

### Chunking and file splitting

:::info Added in `v1.36.0`
Chunking and `BACKUP_CHUNK_TARGET_SIZE` were backported to `v1.33.14`, `v1.34.11`, and `v1.35.4`. The other variables were added later. See the table below.
:::

On every backup, full or incremental, Weaviate packs each [shard's](/weaviate/concepts/storage.md#logical-storage-units-indexes-shards-stores) files into chunks:

- Each of the shard's biggest files gets a **chunk of its own**.
- A file larger than `BACKUP_SPLIT_FILE_SIZE` is **split into parts**, and each part gets a chunk of its own that holds nothing else.
- The remaining smaller files are packed together into **shared chunks** of roughly `BACKUP_CHUNK_TARGET_SIZE`.

Chunking matters because it determines how much a later [incremental backup](#incremental-backups) can reuse:

- Only a file with a chunk of its own can be referenced from the base backup instead of copied again, and only if Weaviate also treats the file as immutable.
- A big file that Weaviate keeps rewriting has its own chunk but is still re-uploaded on every backup.
- Shared chunks are re-uploaded on every incremental backup, even if nothing in them changed.

A file gets its own chunk when it reaches the **qualifying size**: the larger of `BACKUP_MIN_CHUNK_SIZE` and the size of the shard's Nth largest file, where N is `BACKUP_MAX_INDIVIDUAL_FILES`, reduced on an incremental backup by the number of files already reused from the base backup. This budget is shared across a whole backup chain rather than renewed for each backup in it. Because the larger value wins, `BACKUP_MIN_CHUNK_SIZE` is only a floor. Lowering it never reduces how many files qualify. Which knob qualifies more files depends on the shard. With N or more files above the floor, raise `BACKUP_MAX_INDIVIDUAL_FILES`. With fewer, lower `BACKUP_MIN_CHUNK_SIZE`.

<details>
  <summary>
    Diagram: how a file becomes a chunk
  </summary>

```mermaid
flowchart TD
    File["Shard file"]
    Qualifies{"Reaches the<br>qualifying size?"}
    OverSplit{"Larger than<br>the split size?"}
    Own["Own chunk"]
    Parts["Split into parts,<br>one chunk per part"]
    Shared["Packed into a<br>shared chunk"]
    Immutable{"Immutable<br>file?"}
    Reusable["Reusable by later<br>incremental backups"]
    Reuploaded["Re-uploaded on<br>every backup"]

    File --> Qualifies
    Qualifies -->|"No"| Shared
    Qualifies -->|"Yes"| OverSplit
    OverSplit -->|"No"| Own
    OverSplit -->|"Yes"| Parts
    Own --> Immutable
    Parts --> Immutable
    Immutable -->|"Yes"| Reusable
    Immutable -->|"No"| Reuploaded
    Shared --> Reuploaded

    style File fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Qualifies fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style OverSplit fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Own fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Parts fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Shared fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Immutable fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Reusable fill:#ffffff,stroke:#B9C8DF,color:#130C49
    style Reuploaded fill:#ffffff,stroke:#B9C8DF,color:#130C49
```

</details>

The parts of a split file are sized by `BACKUP_SPLIT_FILE_SIZE`, not by the chunk target: Weaviate divides the file into roughly equal parts that are each at least half and at most the full split size. At the defaults, a chunk carrying a split part is therefore up to `50GiB`. That is far larger than the `10MiB` chunk target, not smaller.

The three size variables accept a plain number of bytes or a number with a case-sensitive unit suffix (`B`, `KB`, `MB`, `GB`, `TB`, `KiB`, `MiB`, `GiB`, `TiB`), for example `4MiB`. Decimal and binary suffixes are distinct: `MB` is 1,000,000 bytes while `MiB` is 1,048,576 bytes. They also accept `unlimited` or `nolimit`, which is how you disable file splitting through `BACKUP_SPLIT_FILE_SIZE`. All three are read at startup, so changing them requires a restart.

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_MIN_CHUNK_SIZE` | no | A floor on the qualifying size a file must reach to get a chunk of its own. Defaults to `1MiB`.<br/><br/>Added in `v1.36.3` (backported to `v1.34.18`, `v1.35.13`). |
| `BACKUP_CHUNK_TARGET_SIZE` | no | The size Weaviate aims for when packing several smaller files into a shared chunk. Defaults to `10MiB`.<br/><br/>Added in `v1.36.0` (backported to `v1.33.14`, `v1.34.11`, `v1.35.4`). |
| `BACKUP_SPLIT_FILE_SIZE` | no | The size above which a file is split into parts. Set it to `unlimited` to disable splitting. Defaults to `50GiB`.<br/><br/>Added in `v1.36.5` (backported to `v1.35.15`). |
| `BACKUP_MAX_INDIVIDUAL_FILES` | no | How many of a shard's biggest files Weaviate aims to give a chunk of their own. This is a target rather than a hard cap. The value is a count, not a size, and it must be greater than `0`. Defaults to `100`. Settable without a restart through the `backup_max_individual_files` [runtime configuration](./env-vars/runtime-config.md) key.<br/><br/>Added in `v1.37.14` and `v1.38.7`. |

:::note How Weaviate adjusts these values

These settings are lower bounds rather than exact values:

- `BACKUP_CHUNK_TARGET_SIZE` and `BACKUP_SPLIT_FILE_SIZE` are raised to the qualifying size if you set them lower.
- If a shard holds fewer files than the `BACKUP_MAX_INDIVIDUAL_FILES` budget (after subtracting files already reused on an incremental backup), the qualifying size falls back to the size of the shard's smallest file, still raised to `BACKUP_MIN_CHUNK_SIZE` if that is larger.

:::

### Skip the storage access check

When a cloud backup backend (`backup-s3`, `backup-gcs`, or `backup-azure`) initializes, Weaviate verifies that the configured credentials can write to and delete from the target bucket. It does this by writing a temporary `access-check` object and then removing it. This probe fails on immutable (write-once / WORM) buckets, or with least-privilege credentials that are not permitted to delete objects.

Set `BACKUP_SKIP_ACCESS_CHECK=true` to skip this probe. The variable applies to all cloud backup backends, defaults to `false`, and is applied at startup (a restart is required to change it).

| Environment variable | Required | Description |
| --- | --- | --- |
| `BACKUP_SKIP_ACCESS_CHECK` | no | Skip the write-and-delete access check performed when a backup backend initializes. Set to `true` for immutable (write-once / WORM) buckets or least-privilege credentials that cannot delete objects. Defaults to `false`.<br/><br/>Added in `v1.37.8`. |

## Other Use cases

### Migrating to another environment

The flexibility around backup providers opens up new use cases. Besides using the backup & restore feature for disaster recovery, you can also use it for duplicating environments or migrating between clusters.

For example, consider the following situation: You would like to do a load test on production data. If you would do the load test in production it might affect users. An easy way to get meaningful results without affecting uses it to duplicate your entire environment. Once the new production-like "loadtest" environment is up, create a backup from your production environment and restore it into your "loadtest" environment. This even works if the production environment is running on a completely different cloud provider than the new environment.

## Troubleshooting and notes

- Single node backup is available starting in Weaviate `v1.15`. Multi-node backups is available starting in `v1.16`.
- In some cases, backups can take a long time, or get "stuck", causing Weaviate to be unresponsive. If this happens, you can [cancel the backup](#cancel-backup) and try again.
- If a backup module is misconfigured, such as having an invalid backup path, it can cause Weaviate to not start. Review the system logs for any errors.
- RBAC roles and users are not restored by default. You need to enable them manually through the configuration properties when [restoring a backup](#restore-roles-and-users).

## Related pages
- <SkipLink href="/weaviate/api/rest#tag/backups">References: REST API: Backups</SkipLink>

## Questions and feedback

import DocsFeedback from '/_includes/docs-feedback.mdx';

<DocsFeedback/>
