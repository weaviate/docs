---
title: Runtime configuration management
sidebar_label: Runtime configuration
sidebar_position: 1
image: og/docs/configuration.jpg
---

import RuntimeConfig from '/_includes/feature-notes/runtime-config.mdx';

<RuntimeConfig/>

Weaviate supports runtime configuration management, allowing some configurations to be changed without any further restarts.

Most runtime configurations correspond to an existing environment variable. When a runtime configuration is updated, it overrides the value set by the corresponding environment variable.

## How to set up runtime configuration

1.  **Enable the feature**
    Set the environment variable `RUNTIME_OVERRIDES_ENABLED` to `true`.

2.  **Provide an overrides file**
    Create a configuration file that contains the runtime overrides and point to it using the `RUNTIME_OVERRIDES_PATH` variable.

    <details>
    <summary>Example configuration override file</summary>

    ```yaml title="overrides.yaml"
    maximum_allowed_collections_count: 8
    autoschema_enabled: true
    async_replication_disabled: false
    ```

    </details>

3.  **Set the update interval**
    Set the `RUNTIME_OVERRIDES_LOAD_INTERVAL` variable to define how often Weaviate should check for configuration changes (default is `2m`).

4.  **Restart the instance**
    In order to finish the setup, restart your Weaviate instance.

### Configuration variables

The following environment variables are used to control runtime configuration management:

| Variable                          | Description                                                                  | Type                 |
| :-------------------------------- | :--------------------------------------------------------------------------- | :------------------- |
| `RUNTIME_OVERRIDES_ENABLED`       | If set, the runtime configuration management is enabled. Default: `false`    | `boolean`            |
| `RUNTIME_OVERRIDES_PATH`          | Path of the configuration override file.                      | `string - file path` |
| `RUNTIME_OVERRIDES_LOAD_INTERVAL` | The interval between reading the configuration override file. Default: `2m`  | `string - duration`  |

## Available overrides

:::caution An unrecognized key is ignored, not rejected
Weaviate reads only the keys listed below. Any other key in the overrides file is skipped silently — there is no error and no log entry — so a typo or a key from a newer version leaves the setting at its environment-variable value while the file looks correct. Check spelling against this list, then confirm the change took effect in the logs (see [Configuration changes](#configuration-changes)).
:::

The following overrides are currently supported:

### General

| Runtime override name                            | Environment variable name                    |
| :----------------------------------------------- | :------------------------------------------- |
| `async_replication_disabled`                     | `ASYNC_REPLICATION_DISABLED`                 |
| `async_replication_scheduler_workers`            | `ASYNC_REPLICATION_SCHEDULER_WORKERS`        |
| `async_replication_hashtree_init_concurrency`    | `ASYNC_REPLICATION_HASHTREE_INIT_CONCURRENCY`|
| `async_replication_cluster_max_workers` _(removed in `v1.38` and `v1.37.3`)_ | `ASYNC_REPLICATION_CLUSTER_MAX_WORKERS` _(removed in `v1.38` and `v1.37.3`)_ |
| `autoschema_enabled`                             | `AUTOSCHEMA_ENABLED`                         |
| `backup_dedupe_convergence_timeout`              | `BACKUP_DEDUPE_CONVERGENCE_TIMEOUT`          |
| `backup_max_individual_files`                    | `BACKUP_MAX_INDIVIDUAL_FILES`                |
| `debug_endpoints_enabled`                        | `DEBUG_ENDPOINTS_ENABLED`                    |
| `default_quantization`                           | `DEFAULT_QUANTIZATION`                       |
| `default_sharding_count`                         | `DEFAULT_SHARDING_COUNT`                     |
| `default_vector_index`                           | `DEFAULT_VECTOR_INDEX`                       |
| `disable_graphql`                                | `DISABLE_GRAPHQL`                            |
| `export_default_bucket`                          | `EXPORT_DEFAULT_BUCKET`                      |
| `export_default_path`                            | `EXPORT_DEFAULT_PATH`                        |
| `export_enabled`                                 | `EXPORT_ENABLED`                             |
| `export_parallelism`                             | `EXPORT_PARALLELISM`                         |
| `grpc_web_enabled`                               | _(not applicable)_                           |
| `inverted_sorter_disabled`                       | `INVERTED_SORTER_DISABLED`                   |
| `maximum_allowed_collections_count`              | `MAXIMUM_ALLOWED_COLLECTIONS_COUNT`          |
| `namespace_cleanup_interval`                     | `NAMESPACE_CLEANUP_INTERVAL`                 |
| `objects_ttl_batch_size`                          | `OBJECTS_TTL_BATCH_SIZE`                     |
| `objects_ttl_concurrency_factor`                  | `OBJECTS_TTL_CONCURRENCY_FACTOR`             |
| `objects_ttl_delete_schedule`                    | `OBJECTS_TTL_DELETE_SCHEDULE`                |
| `objects_ttl_pause_duration`                      | `OBJECTS_TTL_PAUSE_DURATION`                 |
| `objects_ttl_pause_every_no_batches`              | `OBJECTS_TTL_PAUSE_EVERY_NO_BATCHES`         |
| `operational_mode`                               | `OPERATIONAL_MODE`                           |
| `query_admission_control_disabled`               | `QUERY_ADMISSION_CONTROL_DISABLED`           |
| `query_slow_log_enabled`                         | `QUERY_SLOW_LOG_ENABLED`                     |
| `query_slow_log_threshold`                       | `QUERY_SLOW_LOG_THRESHOLD`                   |
| `replica_movement_minimum_async_wait`            | `REPLICA_MOVEMENT_MINIMUM_ASYNC_WAIT`        |
| `revectorize_check_disabled`                     | `REVECTORIZE_CHECK_DISABLED`                 |
| `suspend_reconcile_interval`                     | `SUSPEND_RECONCILE_INTERVAL`                 |
| `tenant_activity_read_log_level`                 | `TENANT_ACTIVITY_READ_LOG_LEVEL`             |
| `tenant_activity_write_log_level`                | `TENANT_ACTIVITY_WRITE_LOG_LEVEL`            |

### Raft settings

| Runtime override name       | Environment variable name   |
| :-------------------------- | :-------------------------- |
| `raft_drain_sleep`          | `RAFT_DRAIN_SLEEP`          |
| `raft_timeouts_multiplier`  | `RAFT_TIMEOUTS_MULTIPLIER`  |

### Usage tracking

| Runtime override name          | Environment variable name      |
| :----------------------------- | :----------------------------- |
| `usage_gcs_bucket`             | `USAGE_GCS_BUCKET`             |
| `usage_gcs_prefix`             | `USAGE_GCS_PREFIX`             |
| `usage_policy_version`         | `USAGE_POLICY_VERSION`         |
| `usage_s3_bucket`              | `USAGE_S3_BUCKET`              |
| `usage_s3_prefix`              | `USAGE_S3_PREFIX`              |
| `usage_scrape_interval`        | `USAGE_SCRAPE_INTERVAL`        |
| `usage_shard_concurrency`      | `USAGE_SHARD_CONCURRENCY`      |
| `usage_verify_permissions`     | `USAGE_VERIFY_PERMISSIONS`     |

### Authentication

| Runtime override name                      | Environment variable name              |
| :----------------------------------------- | :------------------------------------- |
| `authentication_oidc_certificate`          | `AUTHENTICATION_OIDC_CERTIFICATE`      |
| `authentication_oidc_client_id`            | `AUTHENTICATION_OIDC_CLIENT_ID`        |
| `authentication_oidc_groups_claim`         | `AUTHENTICATION_OIDC_GROUPS_CLAIM`     |
| `authentication_oidc_issuer`               | `AUTHENTICATION_OIDC_ISSUER`           |
| `authentication_oidc_jwks_url`             | `AUTHENTICATION_OIDC_JWKS_URL`         |
| `authentication_oidc_scopes`               | `AUTHENTICATION_OIDC_SCOPES`           |
| `authentication_oidc_skip_client_id_check` | `AUTHENTICATION_OIDC_SKIP_CLIENT_ID_CHECK` |
| `authentication_oidc_username_claim`       | `AUTHENTICATION_OIDC_USERNAME_CLAIM`   |

### MCP

Added in `v1.38`. Toggling these at runtime does not require a cluster restart: the HTTP handlers stay registered and per-request checks pick up the new value. See [MCP server](/weaviate/configuration/mcp-server.mdx) for behavior details.

| Runtime override name             | Environment variable name           |
| :-------------------------------- | :---------------------------------- |
| `mcp_server_enabled`              | `MCP_SERVER_ENABLED`                |
| `mcp_server_write_access_enabled` | `MCP_SERVER_WRITE_ACCESS_ENABLED`   |

`MCP_SERVER_CONFIG_PATH` is intentionally **not** runtime-configurable, because tool descriptions are baked into the tool schemas at registration.

Refer to the [Environment variables](./index.md) page for descriptions on each configuration option

## Operation and monitoring

Runtime configuration is based on tracking configuration file changes, which involves certain operational considerations.
If Weaviate cannot read or parse the runtime configuration file at startup (e.g., malformed YAML), it logs an error and starts with the environment variable values. It does not load the file again until the next restart.

When modifying the runtime configuration file for a running Weaviate instance, if the new configuration is invalid, Weaviate continues using the last valid configuration that is stored in memory. Error logs and metrics will indicate when configuration loading fails.

### Metrics

Weaviate provides the following [metrics to help you monitor](../../configuration/monitoring.md) runtime configuration status:

| Metric Name                                 | Description                                                                                                       |
| :------------------------------------------ | :---------------------------------------------------------------------------------------------------------------- |
| `weaviate_runtime_config_last_load_success` | Indicates whether the last loading attempt was successful (`1` for success, `0` for failure)                      |
| `weaviate_runtime_config_hash`              | Hash value of the currently active runtime configuration, useful for tracking when new configurations take effect |

### Logs

Weaviate provides detailed logging to help you monitor runtime configuration changes and troubleshoot issues.

#### Configuration changes

When runtime configuration values are successfully updated, you'll see an `INFO` log. For example:

```
runtime overrides: config 'MaximumAllowedCollectionsCount' changed from '-1' to '7'  action=runtime_overrides_changed field=MaximumAllowedCollectionsCount new_value=7 old_value=-1
```

#### Configuration validation errors

When an invalid configuration is detected while Weaviate is running, you'll see an `ERROR` log. For example:

```
loading runtime config every 2m failed, using old config: invalid yaml
```

### Failure modes

If Weaviate cannot parse the file at all, it applies nothing from it. A single bad value is different: it is skipped and logged, and the rest of the file still applies. An unrecognized key is not read at all.

**1. Startup with a missing or malformed file** - If Weaviate attempts to start with a runtime configuration file it cannot read or parse, it logs an error and starts with the environment variable values. The periodic reload does not run, so fixing the file takes effect only after another restart.

**2. A malformed file during runtime** - When Weaviate is running and the runtime configuration file becomes unparseable:

- Weaviate continues using the last valid configuration stored in memory
- Error logs and metrics indicate the configuration loading failure
- If Weaviate restarts before the file is fixed, it starts with the environment variable values, as described above

The last valid configuration is held only in memory. It protects a running instance from falling back to the environment variable values, but it does not survive a restart.

Here is an example scenario:

1.  Environment variable `MAXIMUM_ALLOWED_COLLECTIONS_COUNT` is set to 10
2.  Runtime configuration `MaximumAllowedCollectionsCount` overrides this to 4
3.  After some time, the runtime configuration file becomes invalid
4.  Weaviate continues using the last valid value (4) while running
5.  If Weaviate restarts before the file is fixed, it starts with the environment variable value (10)
6.  The value stays at 10 until the file is fixed and Weaviate is restarted again

This is why it's important to set up monitoring and alerting based on the provided metrics and logs to proactively identify and resolve configuration issues.
