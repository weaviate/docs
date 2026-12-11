---
title: Monitoring
image: og/docs/configuration.jpg
# tags: ['configuration', 'operations', 'monitoring', 'observability']
---

Weaviate can expose Prometheus-compatible metrics for monitoring. A standard
Prometheus/Grafana setup can be used to visualize metrics on various
dashboards.

Metrics can be used to measure request latencies, import
speed, time spent on vector vs object storage, memory usage, application usage,
and more.

## Configure Monitoring

### Enable within Weaviate

To tell Weaviate to collect metrics and expose them in a Prometheus-compatible
format, all that's required is to set the following [environment variable](./env-vars/index.md#PROMETHEUS_MONITORING_ENABLED):

```sh
PROMETHEUS_MONITORING_ENABLED=true
```

By default, Weaviate will expose the metrics at `<hostname>:2112/metrics`. You
can optionally change the port to a custom port using the following environment
variable:

```sh
PROMETHEUS_MONITORING_PORT=3456
```

<details>
  <summary>Advanced metrics configuration options</summary>

These are all the variables that shape the metrics Weaviate exposes. They take effect only while `PROMETHEUS_MONITORING_ENABLED` is `true`:

| Variable | Description | Default |
| --- | --- | --- |
| [`PROMETHEUS_MONITORING_ENABLED`](./env-vars/index.md#PROMETHEUS_MONITORING_ENABLED) | Collect metrics and serve them at `/metrics`. | `false` |
| [`PROMETHEUS_MONITORING_PORT`](./env-vars/index.md#PROMETHEUS_MONITORING_PORT) | Port the metrics endpoint listens on. | `2112` |
| [`PROMETHEUS_MONITORING_GROUP`](./env-vars/index.md#PROMETHEUS_MONITORING_GROUP) | Group metrics by node, not by collection and shard. Weaviate sets the `class_name` and `shard_name` labels to `n/a`. Other labels, such as `operation` or `collection_namespace`, still split a metric into several series. In this mode, Weaviate does not report the [LSM segment metrics](#general-lsm-store) or `lsm_memtable_size`. | `false` |
| [`PROMETHEUS_MONITORING_METRIC_NAMESPACE`](./env-vars/index.md#PROMETHEUS_MONITORING_METRIC_NAMESPACE) | Read, but has no effect in `v1.41`. It does not change any metric name. See [Metric names and labels](#metric-names-and-labels). | `""` |
| [`PROMETHEUS_MONITOR_CRITICAL_BUCKETS_ONLY`](./env-vars/index.md#PROMETHEUS_MONITOR_CRITICAL_BUCKETS_ONLY) | Report per-segment LSM metrics only for the objects bucket and the compressed-vector buckets. Cuts cardinality on clusters with many collections or tenants. | `false` |

</details>

### Scrape metrics from Weaviate

Metrics are typically scraped into a time-series database, such as Prometheus.
How you consume metrics depends on your setup and environment.

The [Weaviate examples repo contains a fully pre-configured setup using
Prometheus, Grafana and some example
dashboards](https://github.com/weaviate/weaviate-examples/tree/main/monitoring-prometheus-grafana).
You can start up a full-setup including monitoring and dashboards with a single
command. In this setup the following components are used:

- Docker Compose is used to provide a fully-configured setup that can be
  started with a single command.
- Weaviate is configured to expose Prometheus metrics as outlined in the
  section above.
- A Prometheus instance is started with the setup and configured to scrape
  metrics from Weaviate every 15s.
- A Grafana instance is started with the setup and configured to use the
  Prometheus instance as a metrics provider. Additionally, it runs a dashboard
  provider that contains a few sample dashboards.

### Multi-tenancy

When using multi-tenancy, we suggest setting the `PROMETHEUS_MONITORING_GROUP` [environment variable](./env-vars/index.md#PROMETHEUS_MONITORING_GROUP) as `true`. Metrics are then not split by tenant.

### Metric names and labels

- Weaviate adds no common prefix to metric names. Each metric has a fixed name, as this page lists it. Some names start with `weaviate_` and some, such as `object_count`, do not.
- Weaviate does not add a `pod` label. Labels such as `pod` or `namespace` come from your Prometheus scrape or relabeling configuration.
- A metric with labels can appear only after Weaviate records a value for it.

To list the metrics and labels a node exposes, request its metrics endpoint directly (port `2112`, or your `PROMETHEUS_MONITORING_PORT`):

```bash
curl http://<node>:2112/metrics
```

## Obtainable Metrics

:::info Versioning & breaking changes

Be aware that metrics do not follow the semantic versioning guidelines of other Weaviate features. Weaviate's main APIs are stable and breaking changes are extremely rare. Metrics, however, have shorter feature lifecycles. It can sometimes be necessary to introduce an incompatible change or entirely remove a metric, for example, because the cost of observing a specific metric in production has grown too high. As a result, it is possible that a Weaviate minor release contains a breaking change for the Monitoring system. If so, it will be clearly highlighted in the [release notes](https://github.com/weaviate/weaviate/releases).

:::

The list of metrics that are obtainable through Weaviate's metric system is constantly being expanded. The complete list of metrics can be found in the source code files:

- [`usecases/monitoring/prometheus.go`](https://github.com/weaviate/weaviate/blob/main/usecases/monitoring/prometheus.go)
- [`usecases/replica/metrics.go`](https://github.com/weaviate/weaviate/blob/main/usecases/replica/metrics.go)
- [`adapters/repos/db/metrics.go`](https://github.com/weaviate/weaviate/blob/main/adapters/repos/db/metrics.go)
- [`adapters/repos/db/lsmkv/metrics.go`](https://github.com/weaviate/weaviate/blob/main/adapters/repos/db/lsmkv/metrics.go)
- [`adapters/repos/db/lsmkv/memtable_metrics.go`](https://github.com/weaviate/weaviate/blob/main/adapters/repos/db/lsmkv/memtable_metrics.go)

This page describes metrics and their uses. Typically metrics are quite granular, as they can always be aggregated later on. For example if the granularity is "shard", you could aggregate all "shard" metrics of the same "class" (collection) to obtain a class metrics, or aggregate all metrics to obtain the metric for the entire Weaviate instance.

### General & build information

| Metric                                      | Description                                                                                                                   | Labels                                       | Type    |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------- |
| `weaviate_build_info`                       | Provides general information about the build (What version is currently running? How long has this version been running, etc) | `version`, `revision`, `branch`, `goVersion` | `Gauge` |
| `weaviate_license_status`                   | The [edition](/deploy/enterprise#check-your-edition) and license status of this node. The series for the current status has the value `1`, and the others `0`. Added in `v1.40`. | `edition`, `status`                          | `Gauge` |
| `weaviate_runtime_config_hash`              | Hash value of the currently active runtime configuration, useful for tracking when new configurations take effect             | `sha256`                                     | `Gauge` |
| `weaviate_runtime_config_last_load_success` | Indicates whether the last loading attempt was successful (`1` for success, `0` for failure)                                  | None                                         | `Gauge` |
| `weaviate_schema_collections`               | Shows the total number of collections at any given point                                                                      | `nodeID`, `collection_namespace`             | `Gauge` |
| `weaviate_schema_shards`                    | Shows the total number of shards at any given point                                                                           | `nodeID`, `status` (HOT, COLD, WARM, FROZEN) | `Gauge` |

### Object and query operations

#### Batch operations

| Metric                          | Description                                                                                                                                                                                             | Labels                                  | Type        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------- |
| `batch_durations_ms`            | Duration of a single batch operation in ms. The `operation` label further defines what operation as part of the batch (e.g. object, inverted, vector) is being used. Granularity is a shard of a class. | `operation`, `class_name`, `shard_name` | `Histogram` |
| `batch_delete_durations_ms`     | Duration of a batch delete in ms. The `operation` label further defines what operation as part of the batch delete is being measured. Granularity is a shard of a class                                 | `operation`, `class_name`, `shard_name` | `Summary`   |
| `batch_size_bytes`              | Size of a raw batch request batch in bytes                                                                                                                                                              | `api`, `collection_namespace`           | `Summary`   |
| `batch_size_objects`            | Number of objects in a batch                                                                                                                                                                            | None                                    | `Summary`   |
| `batch_size_tenants`            | Number of unique tenants referenced in a batch                                                                                                                                                          | None                                    | `Summary`   |
| `batch_objects_processed_total` | Number of objects processed in a batch                                                                                                                                                                  | `class_name`, `shard_name`              | `Counter`   |
| `batch_objects_processed_bytes` | Number of bytes processed in a batch                                                                                                                                                                    | `class_name`, `shard_name`              | `Counter`   |

#### Object operations

| Metric                 | Description                                                                                                                                                                                                                                  | Labels                                          | Type      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------- |
| `object_count`         | Numbers of objects present. Granularity is a shard of a class. Updated when a shard flushes its in-memory data to disk or when an object count is requested, not on every insert, so it can lag by tens of seconds after an import. With `PROMETHEUS_MONITORING_GROUP`, Weaviate updates it periodically, with one value per namespace on each node. Without namespaces, that is one value per node. | `class_name`, `shard_name`, `collection_namespace` | `Gauge`   |
| `objects_durations_ms` | Duration of an individual object operation, such as `put`, `delete`, etc. as indicated by the `operation` label, also as part of a batch. The `step` label adds additional precision to each `operation`. Granularity is a shard of a class. | `operation`, `step`, `class_name`, `shard_name` | `Summary` |

#### Query operations

| Metric                                 | Description                                                                                                  | Labels                                      | Type        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ----------- |
| `concurrent_queries_count`             | Number of concurrently running query operations                                                              | `class_name`, `query_type`                  | `Gauge`     |
| `queries_durations_ms`                 | Duration of object search queries in milliseconds. Covers GraphQL `Get`, gRPC search, REST search and the hybrid search tool of the MCP server. All of them are labeled `query_type="get_graphql"`. Aggregations are not included. | `class_name`, `query_type`, `collection_namespace` | `Histogram` |
| `queries_filtered_vector_durations_ms` | Duration of queries in milliseconds                                                                          | `class_name`, `shard_name`, `operation`     | `Summary`   |
| `requests_total`                       | Number of REST and GraphQL requests, by result. gRPC requests are not counted here. To count gRPC requests, use `weaviate_grpc_server_request_duration_seconds_count` filtered on `grpc_service="weaviate.v1.Weaviate"`. See [API servers](#api-servers). | `status` (ok, user_error, server_error), `class_name`, `api` (rest, graphql), `query_type` | `Gauge`     |
| `query_dimensions_total`               | The vector dimensions used by any read-query that involves vectors                                           | `query_type`, `operation`, `class_name`     | `Counter`   |
| `query_dimensions_combined_total`      | The vector dimensions used by any read-query that involves vectors, aggregated across all classes and shards | None                                        | `Counter`   |

#### Query admission

Added in `v1.40`, and backported to `v1.37.17`, `v1.38.15` and `v1.39.4`. These metrics track query admission control, which limits the search work a node runs at once. See [`QUERY_ADMISSION_BUDGET`](./env-vars/index.md#QUERY_ADMISSION_BUDGET).

| Metric                                  | Description                                                                          | Labels | Type        |
| --------------------------------------- | ------------------------------------------------------------------------------------ | ------ | ----------- |
| `query_admission_used_budget`           | Budget currently granted to admitted queries                                         | None   | `Gauge`     |
| `query_admission_inflight`              | Number of queries that currently hold an admission grant                             | None   | `Gauge`     |
| `query_admission_waiting`               | Number of queries currently waiting for admission                                    | None   | `Gauge`     |
| `query_admission_shed_total`            | Total number of queries rejected because the node was overloaded and the wait queue was full | None   | `Counter`   |
| `query_admission_grant_size`            | Distribution of the budget granted to each admitted query                            | None   | `Histogram` |
| `query_admission_wait_duration_seconds` | Time that queued queries waited before they were admitted or cancelled               | None   | `Histogram` |

### API servers

These metrics cover the requests that the REST (including GraphQL) and gRPC servers handle. The gRPC metrics also count internal requests between nodes. To see only client requests, filter on `grpc_service="weaviate.v1.Weaviate"`.

| Metric                                         | Description                                   | Labels                              | Type        |
| ---------------------------------------------- | --------------------------------------------- | ----------------------------------- | ----------- |
| `weaviate_http_request_duration_seconds`       | Time spent serving HTTP requests, in seconds  | `method`, `route`, `status_code`    | `Histogram` |
| `weaviate_http_request_size_bytes`             | Size of the HTTP requests received, in bytes  | `method`, `route`                   | `Histogram` |
| `weaviate_http_response_size_bytes`            | Size of the HTTP responses sent, in bytes     | `method`, `route`                   | `Histogram` |
| `weaviate_http_requests_inflight`              | Number of HTTP requests currently in progress | `method`, `route`                   | `Gauge`     |
| `weaviate_grpc_server_request_duration_seconds` | Time spent serving gRPC requests, in seconds. The `_count` series counts requests. | `grpc_service`, `method`, `status` | `Histogram` |
| `weaviate_grpc_server_request_size_bytes`      | Size of the gRPC requests received, in bytes  | `grpc_service`, `method`            | `Histogram` |
| `weaviate_grpc_server_response_size_bytes`     | Size of the gRPC responses sent, in bytes     | `grpc_service`, `method`            | `Histogram` |
| `weaviate_grpc_server_requests_inflight`       | Number of gRPC requests currently in progress | `grpc_service`, `method`            | `Gauge`     |

### Vector index

#### General vector index

| Metric                                                 | Description                                                                                                                                                                                    | Labels                                          | Type      |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------- |
| `vector_index_size`                                    | The allocated capacity of the vector index, not the number of vectors in it. The index grows in steps ahead of the data, so the value is typically larger than the number of vectors imported. | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_index_operations`                              | Total number of mutating operations on the vector index. The operation itself is defined by the `operation` label.                                                                             | `operation`, `class_name`, `shard_name`         | `Gauge`   |
| `vector_index_durations_ms`                            | Duration of regular vector index operation, such as insert or delete. The operation itself is defined through the `operation` label. The `step` label adds more granularity to each operation. | `operation`, `step`, `class_name`, `shard_name` | `Summary` |
| `vector_index_maintenance_durations_ms`                | Duration of a sync or async vector index maintenance operation. The operation itself is defined through the `operation` label.                                                                 | `operation`, `class_name`, `shard_name`         | `Summary` |
| `vector_index_tombstones`                              | Number of currently active tombstones in the vector index. Will go up on each incoming delete and go down after a completed repair operation.                                                  | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_index_tombstone_cleanup_threads`               | **Removed in `v1.39.14` and `v1.40.3`.** Number of currently active threads for repairing/cleaning up the vector index after deletes have occurred.                                                                                     | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_index_tombstone_cleaned`                       | **Removed in `v1.39.14` and `v1.40.3`.** Total number of deleted and removed vectors after repair operations.                                                                                                                           | `class_name`, `shard_name`                      | `Counter` |
| `vector_index_tombstone_unexpected_total`              | **Removed in `v1.39.14` and `v1.40.3`.** Total number of unexpected tombstones that were found, for example because a vector was not found for an existing id in the index.                                                        | `class_name`, `shard_name`, `operation`         | `Counter` |
| `vector_index_tombstone_cycle_start_timestamp_seconds` | Unix epoch timestamp of the start of the current tombstone cleanup cycle                                                                                                                       | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_index_tombstone_cycle_end_timestamp_seconds`   | Unix epoch timestamp of the end of the last tombstone cleanup cycle. A negative value indicates that the cycle is still running                                                                | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_index_tombstone_cycle_progress`                | A ratio (percentage) of the progress of the current tombstone cleanup cycle. 0 indicates the very beginning, 1 is a complete cycle.                                                            | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_dimensions_sum`                                | Total dimensions in a shard                                                                                                                                                                    | `class_name`, `shard_name`                      | `Gauge`   |
| `vector_segments_sum`                                  | Total segments in a shard if quantization enabled                                                                                                                                              | `class_name`, `shard_name`                      | `Gauge`   |

#### Vector index (IVF-specific)

| Metric                                            | Description                                                                         | Labels                                  | Type        |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------- | ----------- |
| `vector_index_postings`                           | The size of the vector index postings. Typically much lower than number of vectors. | `class_name`, `shard_name`              | `Gauge`     |
| `vector_index_posting_size_vectors`               | The size of individual vectors in each posting list                                 | `class_name`, `shard_name`              | `Histogram` |
| `vector_index_pending_background_operations`      | Number of background operations yet to be processed                                 | `operation`, `class_name`, `shard_name` | `Gauge`     |
| `vector_index_background_operations_durations_ms` | Duration of typical vector index background operations (split, merge, reassign)     | `operation`, `class_name`, `shard_name` | `Summary`   |
| `vector_index_store_operations_durations_ms`      | Duration of store operations (put, append, get)                                     | `operation`, `class_name`, `shard_name` | `Summary`   |

#### Async index queue

| Metric                                   | Description                                                 | Labels                                      | Type        |
| ---------------------------------------- | ----------------------------------------------------------- | ------------------------------------------- | ----------- |
| `queue_size`                             | Number of records in the queue                              | `class_name`, `shard_name`                  | `Gauge`     |
| `queue_disk_usage`                       | Disk usage of the queue                                     | `class_name`, `shard_name`                  | `Gauge`     |
| `queue_paused`                           | Whether the queue is paused                                 | `class_name`, `shard_name`                  | `Gauge`     |
| `queue_count`                            | Number of queues                                            | `class_name`, `shard_name`                  | `Gauge`     |
| `queue_partition_processing_duration_ms` | Duration in ms of a single partition processing             | `class_name`, `shard_name`                  | `Histogram` |
| `vector_index_queue_insert_count`        | Number of insert operations added to the vector index queue | `class_name`, `shard_name`, `target_vector` | `Counter`   |
| `vector_index_queue_delete_count`        | Number of delete operations added to the vector index queue | `class_name`, `shard_name`, `target_vector` | `Counter`   |

#### Tombstone management

| Metric                             | Description                                              | Labels                     | Type      |
| ---------------------------------- | -------------------------------------------------------- | -------------------------- | --------- |
| `tombstone_find_local_entrypoint`  | **Removed in `v1.39.14` and `v1.40.3`.** Total number of tombstone delete local entrypoint calls | `class_name`, `shard_name` | `Counter` |
| `tombstone_find_global_entrypoint` | **Removed in `v1.39.14` and `v1.40.3`.** Total number of tombstone delete global entrypoint calls | `class_name`, `shard_name` | `Counter` |
| `tombstone_reassign_neighbors`     | Total number of tombstone reassign neighbor calls        | `class_name`, `shard_name` | `Counter` |
| `tombstone_delete_list_size`       | Delete list size of tombstones                           | `class_name`, `shard_name` | `Gauge`   |

### LSM store

The following sections provide detailed metrics for LSM (Log-Structured Merge-tree) bucket operations and replication functionality.

#### General LSM store

When `PROMETHEUS_MONITORING_GROUP` is `true`, Weaviate does not report the segment metrics `lsm_active_segments`, `lsm_objects_bucket_segment_count`, `lsm_compressed_vecs_bucket_segment_count`, `lsm_segment_count`, `lsm_segment_size` and `lsm_segment_unloaded`. It also does not report `lsm_memtable_size`.

| Metric                                     | Description                                                                                                     | Labels                                                          | Type      |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------- |
| `lsm_active_segments`                      | Number of currently present segments per shard. Granularity is shard of a class. Grouped by `strategy`. Not reported when `PROMETHEUS_MONITORING_GROUP` or `PROMETHEUS_MONITOR_CRITICAL_BUCKETS_ONLY` is `true`. | `strategy`, `class_name`, `shard_name`, `path`                  | `Gauge`   |
| `lsm_objects_bucket_segment_count`         | Number of segments per shard in the objects bucket                                                              | `strategy`, `class_name`, `shard_name`, `path`                  | `Gauge`   |
| `lsm_compressed_vecs_bucket_segment_count` | Number of segments per shard in the vectors_compressed bucket                                                   | `strategy`, `class_name`, `shard_name`, `path`                  | `Gauge`   |
| `lsm_segment_count`                        | Number of segments by level                                                                                     | `strategy`, `class_name`, `shard_name`, `path`, `level`         | `Gauge`   |
| `lsm_segment_objects`                      | Number of entries per LSM segment by level. Granularity is shard of a class. Grouped by `strategy` and `level`. | `strategy`, `class_name`, `shard_name`, `path`, `level`         | `Gauge`   |
| `lsm_segment_size`                         | Size of LSM segment by level and unit                                                                           | `strategy`, `class_name`, `shard_name`, `path`, `level`, `unit` | `Gauge`   |
| `lsm_segment_unloaded`                     | Number of unloaded segments                                                                                     | `strategy`, `class_name`, `shard_name`, `path`                  | `Gauge`   |
| `lsm_memtable_size`                        | Size of memtable by path                                                                                        | `strategy`, `class_name`, `shard_name`, `path`                  | `Gauge`   |
| `lsm_memtable_durations_ms`                | Time in ms for a bucket operation to complete                                                                   | `strategy`, `class_name`, `shard_name`, `path`, `operation`     | `Summary` |
| `lsm_bitmap_buffers_usage`                 | Number of bitmap buffers used by size                                                                           | `size`, `operation`                                             | `Counter` |

#### LSM bucket operations

These metrics track read and write operations on LSM buckets, providing detailed visibility into database performance.

| Metric                                        | Description                                                 | Labels                                                                             | Type        |
| --------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| `weaviate_lsm_bucket_read_operation_count`             | Total number of LSM bucket read operations requested        | `operation` (get), `component` (active_memtable, flushing_memtable, segment_group) | `Counter`   |
| `weaviate_lsm_bucket_read_operation_ongoing`           | Number of LSM bucket read operations currently in progress  | `operation` (get), `component` (active_memtable, flushing_memtable, segment_group) | `Gauge`     |
| `weaviate_lsm_bucket_read_operation_failure_count`     | Number of failed LSM bucket read operations                 | `operation` (get), `component` (active_memtable, flushing_memtable, segment_group) | `Counter`   |
| `weaviate_lsm_bucket_read_operation_duration_seconds`  | Duration of LSM bucket read operations in seconds           | `operation` (get), `component` (active_memtable, flushing_memtable, segment_group) | `Histogram` |
| `weaviate_lsm_bucket_write_operation_count`            | Total number of LSM bucket write operations requested       | `operation` (put, delete)                                                          | `Counter`   |
| `weaviate_lsm_bucket_write_operation_ongoing`          | Number of LSM bucket write operations currently in progress | `operation` (put, delete)                                                          | `Gauge`     |
| `weaviate_lsm_bucket_write_operation_failure_count`    | Number of failed LSM bucket write operations                | `operation` (put, delete)                                                          | `Counter`   |
| `weaviate_lsm_bucket_write_operation_duration_seconds` | Duration of LSM bucket write operations in seconds          | `operation` (put, delete)                                                          | `Histogram` |

#### LSM bucket lifecycle

These metrics track the initialization and shutdown of LSM buckets.

| Metric                                 | Description                                                | Labels     | Type        |
| -------------------------------------- | ---------------------------------------------------------- | ---------- | ----------- |
| `weaviate_lsm_bucket_init_count`                | Total number of LSM bucket initializations requested       | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_init_in_progress`          | Number of LSM bucket initializations currently in progress | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_init_failure_count`        | Number of failed LSM bucket initializations                | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_init_duration_seconds`     | Duration of LSM bucket initialization in seconds           | `strategy` | `Histogram` |
| `weaviate_lsm_bucket_shutdown_count`            | Total number of LSM bucket shutdowns requested             | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_shutdown_in_progress`      | Number of LSM bucket shutdowns currently in progress       | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_shutdown_duration_seconds` | Duration of LSM bucket shutdown in seconds                 | `strategy` | `Histogram` |
| `weaviate_lsm_bucket_shutdown_failure_count`    | Number of failed LSM bucket shutdowns                      | `strategy` | `Counter`   |

#### LSM bucket cursors

These metrics track cursor usage patterns in LSM buckets.

| Metric                               | Description                                         | Labels     | Type        |
| ------------------------------------ | --------------------------------------------------- | ---------- | ----------- |
| `weaviate_lsm_bucket_opened_cursors`          | Number of opened LSM bucket cursors                 | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_open_cursors`            | Number of currently open LSM bucket cursors         | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_cursor_duration_seconds` | Duration of LSM bucket cursor operations in seconds | `strategy` | `Histogram` |

#### LSM segment metrics

These metrics provide visibility into LSM segment storage and size distribution.

| Metric                          | Description                          | Labels     | Type        |
| ------------------------------- | ------------------------------------ | ---------- | ----------- |
| `weaviate_lsm_bucket_segment_total`      | Total number of LSM bucket segments  | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_segment_size_bytes` | Size of LSM bucket segments in bytes | `strategy` | `Histogram` |

#### LSM compaction

These metrics track compaction operations that merge and optimize LSM segments.

| Metric                                   | Description                                                                              | Labels     | Type        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- | ---------- | ----------- |
| `weaviate_lsm_bucket_compaction_count`            | Total number of LSM bucket compactions requested                                         | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_compaction_in_progress`      | Number of LSM bucket compactions currently in progress                                   | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_compaction_failure_count`    | Number of failed LSM bucket compactions                                                  | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_compaction_noop_count`       | Number of times the periodic LSM bucket compaction task ran but found nothing to compact | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_compaction_duration_seconds` | Duration of LSM bucket compaction in seconds                                             | `strategy` | `Histogram` |

#### LSM memtable operations

These metrics track memtable flush operations that persist in-memory data to disk.

| Metric                                | Description                                     | Labels     | Type        |
| ------------------------------------- | ----------------------------------------------- | ---------- | ----------- |
| `weaviate_lsm_memtable_flush_total`            | Total number of LSM memtable flushes            | `strategy` | `Counter`   |
| `weaviate_lsm_memtable_flush_in_progress`      | Number of LSM memtable flushes in progress      | `strategy` | `Gauge`     |
| `weaviate_lsm_memtable_flush_failures_total`   | Total number of failed LSM memtable flushes     | `strategy` | `Counter`   |
| `weaviate_lsm_memtable_flush_duration_seconds` | Duration of LSM memtable flush in seconds       | `strategy` | `Histogram` |
| `weaviate_lsm_memtable_flush_size_bytes`       | Size of LSM memtable at flushing time, in bytes | `strategy` | `Histogram` |

#### LSM WAL recovery

These metrics track Write-Ahead Log (WAL) recovery operations during startup.

| Metric                                     | Description                                               | Labels     | Type        |
| ------------------------------------------ | --------------------------------------------------------- | ---------- | ----------- |
| `weaviate_lsm_bucket_wal_recovery_count`            | Total number of LSM bucket WAL recoveries requested       | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_wal_recovery_in_progress`      | Number of LSM bucket WAL recoveries currently in progress | `strategy` | `Gauge`     |
| `weaviate_lsm_bucket_wal_recovery_failure_count`    | Number of failed LSM bucket WAL recoveries                | `strategy` | `Counter`   |
| `weaviate_lsm_bucket_wal_recovery_duration_seconds` | Duration of LSM bucket WAL recovery in seconds            | `strategy` | `Histogram` |

### Schema & cluster consensus

#### Schema & RAFT consensus

:::note Changed in `v1.38.23`, `v1.39.14` and `v1.40.3`
These metrics were renamed with a `weaviate_` prefix and changed from `Summary` to `Histogram`. Before these versions they were called `schema_writes_seconds`, `schema_reads_local_seconds`, `schema_reads_leader_seconds` and `schema_wait_for_version_seconds`.
:::

| Metric                                     | Description                                                   | Labels | Type        |
| ------------------------------------------ | ------------------------------------------------------------- | ------ | ----------- |
| `weaviate_schema_writes_seconds`           | Duration of schema writes (which always involve the leader)   | `type` | `Histogram` |
| `weaviate_schema_reads_local_seconds`      | Duration of local schema reads that do not involve the leader | `type` | `Histogram` |
| `weaviate_schema_reads_leader_seconds`     | Duration of schema reads that are passed to the leader        | `type` | `Histogram` |
| `weaviate_schema_wait_for_version_seconds` | Duration of waiting for a schema version to be reached        | `type` | `Histogram` |

#### RAFT metrics (internal)

| Metric                                                        | Description                                                                                                                          | Labels                    | Type      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | --------- |
| `weaviate_internal_counter_raft_apply`                        | Number of transactions in the configured interval                                                                                    | None                      | `Counter` |
| `weaviate_internal_counter_raft_state_candidate`              | Number of times the raft server initiated an election                                                                                | None                      | `Counter` |
| `weaviate_internal_counter_raft_state_follower`               | Number of times in the configured interval that the raft server became a follower                                                    | None                      | `Summary` |
| `weaviate_internal_counter_raft_state_leader`                 | Number of times the raft server became a leader                                                                                      | None                      | `Counter` |
| `weaviate_internal_counter_raft_transition_heartbeat_timeout` | Number of times that the node transitioned to `candidate` state after not receiving a heartbeat message from the last known leader   | None                      | `Counter` |
| `weaviate_internal_gauge_raft_commitNumLogs`                  | Number of logs processed for application to the finite state machine in a single batch                                               | None                      | `Gauge`   |
| `weaviate_internal_gauge_raft_leader_dispatchNumLogs`         | Number of logs committed to disk in the most recent batch                                                                            | None                      | `Gauge`   |
| `weaviate_internal_gauge_raft_leader_oldestLogAge`            | The number of milliseconds since the oldest log in the leader's log store was written                                                | None                      | `Gauge`   |
| `weaviate_internal_gauge_raft_peers`                          | The number of peers in the raft cluster configuration                                                                                | None                      | `Gauge`   |
| `weaviate_internal_sample_raft_boltdb_logBatchSize`           | Measures the total size in bytes of logs being written to the db in a single batch                                                   | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_sample_raft_boltdb_logSize`                | Measures the size of logs being written to the db                                                                                    | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_sample_raft_boltdb_logsPerBatch`           | Measures the number of logs being written per batch to the db                                                                        | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_sample_raft_boltdb_writeCapacity`          | Theoretical write capacity in terms of the number of logs that can be written per second                                             | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_sample_raft_thread_fsm_saturation`         | An approximate measurement of the proportion of time the Raft FSM goroutine is busy and unavailable to accept new work               | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_sample_raft_thread_main_saturation`        | An approximate measurement of the proportion of time the main Raft goroutine is busy and unavailable to accept new work (percentage) | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_boltdb_getLog`                  | Measures the amount of time spent reading logs from the db (in ms)                                                                   | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_boltdb_storeLogs`               | Time required to record any outstanding logs since the last request to append entries for the given node                             | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_commitTime`                     | Time required to commit a new entry to the raft log on the leader node                                                               | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_fsm_apply`                      | Number of logs committed by the finite state machine since the last interval                                                         | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_fsm_enqueue`                    | Time required to queue up a batch of logs for the finite state machine to apply                                                      | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_raft_leader_dispatchLog`             | Time required for the leader node to write a log entry to disk                                                                       | `quantile=0.5, 0.9, 0.99` | `Summary` |

#### Memberlist (internal)

| Metric                                                 | Description                                                          | Labels                    | Type      |
| ------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------- | --------- |
| `weaviate_internal_sample_memberlist_queue_broadcasts` | Shows the number of messages in the broadcast queue of Memberlist    | `quantile=0.5, 0.9, 0.99` | `Summary` |
| `weaviate_internal_timer_memberlist_gossip`            | Shows the latency distribution of the each gossip made in Memberlist | `quantile=0.5, 0.9, 0.99` | `Summary` |

### System resources

#### File I/O & memory

| Metric                       | Description                           | Labels                  | Type      |
| ---------------------------- | ------------------------------------- | ----------------------- | --------- |
| `file_io_writes_total_bytes` | Total number of bytes written to disk | `operation`, `strategy` | `Summary` |
| `file_io_reads_total_bytes`  | Total number of bytes read from disk  | `operation`             | `Summary` |
| `mmap_operations_total`      | Total number of mmap operations       | `operation`, `strategy` | `Counter` |
| `mmap_proc_maps`             | Number of entries in /proc/self/maps  | None                    | `Gauge`   |

#### Async operations

| Metric                     | Description                                                                                                  | Labels                                          | Type    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------- |
| `async_operations_running` | Count of lazy LSM segment events since the shard was loaded. The `operation` label is `lazySegmentInit`, `lazySegmentLoad`, `lazySegmentClose` or `lazySegmentUnLoad`. The value only goes up, so it does not show how many operations are running now. `path` is always `n/a`. | `operation`, `class_name`, `shard_name`, `path` | `Gauge` |

#### Checksum

| Metric                                 | Description                                     | Labels | Type      |
| -------------------------------------- | ----------------------------------------------- | ------ | --------- |
| `checksum_validation_duration_seconds` | Duration of checksum validation                 | None   | `Summary` |
| `checksum_bytes_read`                  | Number of bytes read during checksum validation | None   | `Summary` |

#### Startup

| Metric                      | Description                                                                                                                                                                     | Labels                                  | Type      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------- |
| `startup_progress`          | **Not updated since `v1.39`. Removed in `v1.39.14` and `v1.40.3`.** Previously, a ratio (percentage) of startup progress for a particular component in a shard.                                       | `operation`, `class_name`, `shard_name` | `Gauge`   |
| `startup_durations_ms`      | Duration of individual startup operations in ms. The operation itself is defined through the `operation` label.                                                                 | `operation`, `class_name`, `shard_name` | `Summary` |
| `startup_diskio_throughput` | Disk I/O throughput in bytes/s at startup operations, such as reading back the HNSW index or recovering LSM segments. The operation itself is defined by the `operation` label. | `operation`, `class_name`, `shard_name` | `Summary` |
| `weaviate_startup_duration_seconds` | Seconds from process start until the node first passed the [readiness check](./status.md) (`/v1/.well-known/ready`). `0` until the node is ready. Added in `v1.39.14` and `v1.40.3`. | None | `Gauge` |
| `weaviate_vector_index_restore_duration_seconds` | Seconds to rebuild a vector index from its on-disk state whenever a shard opens, at startup, on tenant activation or on replica movement. Only observed when there was state to restore. Exposes `_sum` and `_count` only. Added in `v1.39.14` and `v1.40.3`. | None | `Summary` |
| `weaviate_vector_cache_prefill_duration_seconds` | Seconds a vector cache prefill took whenever a shard opens, at startup, on tenant activation or on replica movement. Aborted or failed prefills and shards with nothing to prefill are not observed. Exposes `_sum` and `_count` only. Added in `v1.39.14` and `v1.40.3`. | None | `Summary` |

#### Backup & restore

| Metric                                    | Description                                                                 | Labels                       | Type        |
| ----------------------------------------- | --------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `backup_restore_ms`                       | Duration of a backup restore                                                | `backend_name`, `class_name` | `Summary`   |
| `backup_restore_class_ms`                 | Duration restoring class                                                    | `class_name`                 | `Summary`   |
| `backup_store_to_backend_ms`              | File transfer stage of a backup store                                       | `backend_name`, `class_name` | `Summary`   |
| `bucket_pause_durations_ms`               | Bucket pause durations                                                      | `bucket_dir`                 | `Summary`   |
| `backup_restore_data_transferred`         | Total number of bytes transferred during a backup restore                   | `backend_name`, `class_name` | `Counter`   |
| `backup_store_data_transferred`           | Total number of bytes transferred during a backup store                     | `backend_name`, `class_name` | `Counter`   |
| `weaviate_restore_phase_duration_seconds` | Duration of restore phases (prepare, object_storage_download, schema_apply) | `phase`                      | `Histogram` |

#### Shard management

| Metric                                                | Description                                  | Labels                                                  | Type        |
| ----------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- | ----------- |
| `shards_loaded`                                       | Number of shards loaded                      | None                                                    | `Gauge`     |
| `shards_unloaded`                                     | Number of shards not loaded                  | None                                                    | `Gauge`     |
| `shards_loading`                                      | Number of shards in process of loading       | None                                                    | `Gauge`     |
| `shards_unloading`                                    | Number of shards in process of unloading     | None                                                    | `Gauge`     |
| `weaviate_shards`                                     | Number of shards the node holds, by lifecycle state and by whether the collection opens its shards eagerly at creation or lazily on first access. For each `state`, the sum over `registration` equals the matching `shards_*` gauge. The sum over all labels equals the number of shards in the node's shard map. Added in `v1.39.3`. | `state` (loaded, unloaded, loading, unloading), `registration` (eager, lazy) | `Gauge`     |
| `weaviate_index_shards_total`                         | Total number of shards per index status      | `status` (READONLY, INDEXING, LOADING, READY, SHUTDOWN) | `Gauge`     |
| `weaviate_index_shard_status_update_duration_seconds` | Time taken to update shard status in seconds | `status` (READONLY, INDEXING, LOADING, READY, SHUTDOWN) | `Histogram` |

### Modules & extensions

#### Vectorization (Text2Vec)

| Metric                             | Description                                                      | Labels                    | Type        |
| ---------------------------------- | ---------------------------------------------------------------- | ------------------------- | ----------- |
| `t2v_concurrent_batches`           | Number of batches currently running                              | `vectorizer`              | `Gauge`     |
| `t2v_batch_queue_duration_seconds` | Time of a batch spend in specific portions of the queue          | `vectorizer`, `operation` | `Histogram` |
| `t2v_request_duration_seconds`     | Duration of an individual request to the vectorizer              | `vectorizer`              | `Histogram` |
| `t2v_tokens_in_batch`              | Number of tokens in a user-defined batch                         | `vectorizer`              | `Histogram` |
| `t2v_tokens_in_request`            | Number of tokens in an individual request sent to the vectorizer | `vectorizer`              | `Histogram` |
| `t2v_rate_limit_stats`             | Rate limit stats for the vectorizer                              | `vectorizer`, `stat`      | `Gauge`     |
| `t2v_repeat_stats`                 | Why batch scheduling is repeated                                 | `vectorizer`, `stat`      | `Gauge`     |
| `t2v_requests_per_batch`           | Number of requests required to process an entire (user) batch    | `vectorizer`              | `Histogram` |

#### Tokenizer

| Metric                                  | Description                                      | Labels      | Type        |
| --------------------------------------- | ------------------------------------------------ | ----------- | ----------- |
| `tokenizer_duration_seconds`            | Duration of a tokenizer operation                | `tokenizer` | `Histogram` |
| `tokenizer_requests_total`              | Number of tokenizer requests                     | `tokenizer` | `Counter`   |
| `tokenizer_initialize_duration_seconds` | Duration of a tokenizer initialization operation | `tokenizer` | `Histogram` |
| `token_count_total`                     | Number of tokens processed                       | `tokenizer` | `Counter`   |
| `token_count_per_request`               | Number of tokens processed per request           | `tokenizer` | `Histogram` |

#### Module & external API

| Metric                                     | Description                                                    | Labels                                    | Type        |
| ------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------- | ----------- |
| `weaviate_module_requests_total`           | Number of module requests to external APIs                     | `op`, `api`                               | `Counter`   |
| `weaviate_module_request_duration_seconds` | Duration of an individual request to a module external API     | `op`, `api`                               | `Histogram` |
| `weaviate_module_requests_per_batch`       | Number of items in a batch                                     | `op`, `api`                               | `Histogram` |
| `weaviate_module_request_size_bytes`       | Size (in bytes) of the request sent to an external API         | `op`, `api`                               | `Histogram` |
| `weaviate_module_response_size_bytes`      | Size (in bytes) of the response received from an external API  | `op`, `api`                               | `Histogram` |
| `weaviate_vectorizer_request_tokens`       | Number of tokens in the request sent to an external vectorizer | `inout`, `api`                            | `Histogram` |
| `weaviate_module_request_single_count`     | Number of single-item external API requests                    | `op`, `api`                               | `Counter`   |
| `weaviate_module_request_batch_count`      | Number of batched module requests                              | `op`, `api`                               | `Counter`   |
| `weaviate_module_error_total`              | Number of module errors                                        | `op`, `module`, `endpoint`, `status_code` | `Counter`   |
| `weaviate_module_call_error_total`         | Number of module errors (related to external calls)            | `module`, `endpoint`, `status_code`       | `Counter`   |
| `weaviate_module_response_status_total`    | Number of API response statuses                                | `op`, `endpoint`, `status`                | `Counter`   |
| `weaviate_module_batch_error_total`        | Number of batch errors                                         | `operation`, `class_name`                 | `Counter`   |

#### Usage Tracking

| Metric                                               | Description                                  | Labels                                                 | Type        |
| ---------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------ | ----------- |
| `weaviate_usage_{gcs\|s3}_operations_total`          | Total number of operations for module labels | `operation` (collect/upload), `status` (success/error) | `Counter`   |
| `weaviate_usage_{gcs\|s3}_operation_latency_seconds` | Latency of usage operations in seconds       | `operation` (collect/upload)                           | `Histogram` |
| `weaviate_usage_{gcs\|s3}_resource_count`            | Number of resources tracked by module        | `resource_type` (collections/shards/backups)           | `Gauge`     |
| `weaviate_usage_{gcs\|s3}_uploaded_file_size_bytes`  | Size of the uploaded usage file in bytes     | None                                                   | `Gauge`     |

---

### Replication

#### Async replication

These metrics track asynchronous replication operations for maintaining data consistency across replicas.

:::note Changed in `v1.38`
As of Weaviate `v1.38`, async replication runs through a centralized scheduler with a bounded worker pool (replacing the previous per-shard goroutines). The `weaviate_async_replication_scheduler_*` metrics below are new in `v1.38`, and the `weaviate_async_replication_goroutines_running` metric has been removed.
:::

| Metric                                                   | Description                                                              | Labels                                | Type        |
| -------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------- | ----------- |
| `weaviate_async_replication_scheduler_worker_pool_size`           | Current target size of the scheduler worker pool                         | None                                  | `Gauge`     |
| `weaviate_async_replication_scheduler_workers_active`             | Number of scheduler worker goroutines currently executing a hashbeat cycle | None                                | `Gauge`     |
| `weaviate_async_replication_scheduler_shards_registered`          | Number of shards currently registered with the async replication scheduler | None                                | `Gauge`     |
| `weaviate_async_replication_scheduler_queue_depth`                | Number of shards waiting in the scheduler heap (not in-flight)           | None                                  | `Gauge`     |
| `weaviate_async_replication_hashtree_init_count`                  | Count of async replication hashtree initializations                      | None                                  | `Counter`   |
| `weaviate_async_replication_hashtree_init_running`                | Number of currently running hashtree initializations                     | None                                  | `Gauge`     |
| `weaviate_async_replication_hashtree_init_failure_count`          | Count of async replication hashtree initialization failures              | None                                  | `Counter`   |
| `weaviate_async_replication_hashtree_init_duration_seconds`       | Duration of hashtree initialization in seconds                           | None                                  | `Histogram` |
| `weaviate_async_replication_iteration_count`                      | Count of async replication comparison iterations                         | None                                  | `Counter`   |
| `weaviate_async_replication_iteration_failure_count`              | Count of async replication iteration failures                            | None                                  | `Counter`   |
| `weaviate_async_replication_iteration_duration_seconds`           | Duration of async replication comparison iterations in seconds           | None                                  | `Histogram` |
| `weaviate_async_replication_iteration_running`                    | Number of currently running async replication iterations                 | None                                  | `Gauge`     |
| `weaviate_async_replication_hashtree_diff_duration_seconds`       | Duration of async replication hashtree diff computation in seconds       | None                                  | `Histogram` |
| `weaviate_async_replication_object_digests_diff_duration_seconds` | Duration of async replication object digests diff computation in seconds | None                                  | `Histogram` |
| `weaviate_async_replication_objects_diff_total`                   | Total objects found in diff per hashbeat cycle (queued for propagation or locally deleted before propagation) | None             | `Counter`   |
| `weaviate_async_replication_propagation_count`                    | Count of async replication propagation executions                        | None                                  | `Counter`   |
| `weaviate_async_replication_propagation_failure_count`            | Count of async replication propagation failures                          | None                                  | `Counter`   |
| `weaviate_async_replication_propagation_object_count`             | Count of objects propagated by async replication                         | None                                  | `Counter`   |
| `weaviate_async_replication_propagation_duration_seconds`         | Duration of async replication propagation in seconds                     | None                                  | `Histogram` |
| `weaviate_async_replication_local_deletions_total`                | Total local object deletions applied due to remote-deleted verdicts or deletion-conflict responses during async replication | None | `Counter`   |
| `weaviate_async_replication_reconcile_failures_total`             | Number of indices that failed to reconcile async replication with the global `ASYNC_REPLICATION_DISABLED` flag | None             | `Counter`   |

#### Replication coordinator

These metrics track the replication coordinator's read and write operations across replicas.

| Metric                                            | Description                                                                    | Labels | Type        |
| ------------------------------------------------- | ------------------------------------------------------------------------------ | ------ | ----------- |
| `weaviate_replication_coordinator_writes_succeed_all`      | Count of requests succeeding a write to all replicas                           | None   | `Counter`   |
| `weaviate_replication_coordinator_writes_succeed_some`     | Count of requests succeeding a write to some replicas > CL but less than all   | None   | `Counter`   |
| `weaviate_replication_coordinator_writes_failed`           | Count of requests failing due to consistency level                             | None   | `Counter`   |
| `weaviate_replication_coordinator_reads_succeed_all`       | Count of requests succeeding a read from CL replicas                           | None   | `Counter`   |
| `weaviate_replication_coordinator_reads_succeed_some`      | Count of requests succeeding a read from some replicas < CL but more than zero | None   | `Counter`   |
| `weaviate_replication_coordinator_reads_failed`            | Count of requests failing due to read from replicas                            | None   | `Counter`   |
| `weaviate_replication_read_repair_count`                   | Count of read repairs started                                                  | None   | `Counter`   |
| `weaviate_replication_read_repair_failure`                 | Count of read repairs failed                                                   | None   | `Counter`   |
| `weaviate_replication_coordinator_writes_duration_seconds` | Duration in seconds of write operations to replicas                            | None   | `Histogram` |
| `weaviate_replication_coordinator_reads_duration_seconds`  | Duration in seconds of read operations from replicas                           | None   | `Histogram` |
| `weaviate_replication_read_repair_duration_seconds`        | Duration in seconds of read repair operations                                  | None   | `Histogram` |

#### Shard self-recovery

Added in `v1.40`. These metrics track [Shard Self-Recovery](/deploy/configuration/self-recovery), an [Enterprise Edition](/deploy/enterprise) feature that restores missing shard data from healthy replicas.

| Metric                                                  | Description                                                                                                                  | Labels        | Type        |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------- |
| `weaviate_self_recovery_in_progress`                    | The number of recoveries in progress on this node.                                                                           | None          | `Gauge`     |
| `weaviate_self_recovery_started_total`                  | Recoveries started, by source replica.                                                                                       | `source_node` | `Counter`   |
| `weaviate_self_recovery_completed_total`                | Recoveries finished, by result.                                                                                              | `result`      | `Counter`   |
| `weaviate_self_recovery_duration_seconds`               | The total duration of a recovery, by result.                                                                                 | `result`      | `Histogram` |
| `weaviate_self_recovery_no_data_empty_total`            | Empty shards created on a node that started with its Raft state. A shard directory disappeared, no replica had data, and no healthy replica confirmed the shard empty. Alert on this metric. | None | `Counter` |
| `weaviate_self_recovery_no_data_during_bootstrap_total` | Empty shards created on a node that started without its Raft state, plus every recovery at tenant activation that ends with an empty shard. This typically means that a collection or tenant was created while the node was away, not that data was lost. | None   | `Counter`   |
| `weaviate_self_recovery_no_data_confirmed_empty_total`  | Empty shards created because a healthy replica confirmed that the shard exists and holds no objects.                        | None          | `Counter`   |
| `weaviate_self_recovery_unreachable_peer_total`         | Probes that couldn't reach a replica, by replica.                                                                            | `peer`        | `Counter`   |
| `weaviate_self_recovery_giveup_total`                   | Recoveries that used up all attempts. The shard stays `RECOVERING`.                                                          | None          | `Counter`   |
| `weaviate_self_recovery_accept_empty_total`             | Calls to the `accept-empty` endpoint.                                                                                        | None          | `Counter`   |

Label values:

- **`result`**: `success` · `failure` · `empty_fallback` · `cancelled` · `skipped`.

### MCP server

Added in `v1.38`. These metrics track tool traffic, latency, auth failures, and the live state of the runtime write-access flag for the built-in [Weaviate MCP server](/weaviate/configuration/mcp-server.mdx).

| Metric                                    | Description                                                                                       | Labels           | Type        |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------- | ----------- |
| `weaviate_mcp_tool_calls_total`           | Total MCP tool invocations.                                                                       | `tool`, `status` | `Counter`   |
| `weaviate_mcp_tool_call_duration_seconds` | Latency of MCP tool calls (LatencyBuckets histogram).                                             | `tool`, `status` | `Histogram` |
| `weaviate_mcp_tool_calls_inflight`        | In-flight MCP tool calls per tool. Catches one slow tool starving the rest.                       | `tool`           | `Gauge`     |
| `weaviate_mcp_auth_failures_total`        | MCP authentication and authorization failures.                                                    | `reason`         | `Counter`   |
| `weaviate_mcp_tools_listed_total`         | `tools/list` calls, labeled with whether the write tool was visible in the response.              | `write_access`   | `Counter`   |
| `weaviate_mcp_write_access_enabled`       | Live state of `MCP_SERVER_WRITE_ACCESS_ENABLED`, polled at scrape time. Reflects runtime toggles. | None             | `Gauge`     |

Label values:

- **`tool`**: the MCP tool name (e.g. `weaviate-query-hybrid`, `weaviate-objects-upsert`).
- **`status`**: `success` · `error` · `denied` · `write_disabled`. `denied` covers authorization failures classified via the `Forbidden` / `Unauthenticated` error families. `write_disabled` is emitted when a write call hits the runtime guard.
- **`reason`**: `missing_token` · `invalid_token` · `forbidden` · `unauthenticated`. `missing_token` and `invalid_token` are detected at the principal-extraction step; `forbidden` and `unauthenticated` are detected at authorization time.
- **`write_access`**: `enabled` / `disabled`, matching the live state of `MCP_SERVER_WRITE_ACCESS_ENABLED` at the time of the `tools/list` call.

---

<!-- TODO[g-despot] First we need to create this guide for adding metrics - Extending Weaviate with new metrics is very easy. To suggest a new metric, see the [contributor guide](/contributor-guide).-->

<!--

## What to alert on

Most of the metrics above are for investigating a problem you already know about. This shortlist is for finding out you have one. Every metric named here is defined in a table on this page.

| Alert on | Metric | Why |
| --- | --- | --- |
| A node has gone read-only | `weaviate_index_shards_total{status="READONLY"}` above `0` | Writes are being rejected. Usually disk or memory pressure — see [disk pressure warnings and limits](./persistence.md#disk-pressure-warnings-and-limits). |
| Requests are failing | `requests_total{status="failed"}` rising | The broadest signal that clients are seeing errors. Break it down by `class_name` and `api`. |
| Writes cannot reach a consistency level | `replication_coordinator_writes_failed` rising | Replicas are down or unreachable, so writes at the requested consistency level fail. |
| Replicas are drifting apart | `async_replication_propagation_failure_count` rising, or `async_replication_scheduler_queue_depth` growing steadily | Background repair is failing or falling behind, so replicas stay out of sync. |
| Vector indexing is falling behind | `queue_size` growing steadily while `queue_paused` is `0` | New objects are searchable by keyword but not yet by vector. |
| Deletes are not being cleaned up | `vector_index_tombstones` rising while `vector_index_tombstone_cleaned` is flat | Tombstones accumulate, costing memory and search quality. |
| The store cannot persist | `lsm_memtable_flush_failures_total` or `lsm_bucket_compaction_failure_count` rising | Disk-level failures. Left alone, they end in a read-only node. |
| Memory mappings are running out | `mmap_proc_maps` approaching the host's `vm.max_map_count` | Shards stop loading once the limit is near — see [not enough memory mappings](/errors/cluster-resources#not-enough-memory-mappings). |
| Runtime overrides stopped applying | `weaviate_runtime_config_last_load_success` equal to `0` | The overrides file is unreadable, so the cluster is running the last good configuration. |
| A model provider is rate-limiting you | `weaviate_module_response_status_total{status="429"}` rising | Imports slow down or fail while a provider throttles requests. |

## OpenTelemetry tracing

:::caution Experimental
OpenTelemetry tracing is experimental. The variables below, and the spans they produce, may change or be removed in any release.
:::

Alongside Prometheus metrics, Weaviate can export traces over OTLP to an OpenTelemetry collector. Tracing is off by default. Turn it on and point it at your collector:

```sh
EXPERIMENTAL_OTEL_ENABLED=true
EXPERIMENTAL_OTEL_EXPORTER_OTLP_ENDPOINT=otel-collector:4317
```

By default Weaviate uses the gRPC protocol and samples 1% of traces. The [`EXPERIMENTAL_OTEL_*` environment variables](./env-vars/index.md#opentelemetry-tracing) cover the protocol, the service name and environment reported on each span, the sampling rate, and the export batching.

-->

## Sample Dashboards

Weaviate does not install any dashboards for you, but the Weaviate repository
holds the ones the various Weaviate teams use, both during development and when
helping users. These do not come with any support, but may still be helpful.
Treat them as inspiration to design your own dashboards which fit your uses
perfectly:

| Dashboard                                                                                                                     | Purpose                                                                                                                 | Preview                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Cluster Workload in Kubernetes](https://github.com/weaviate/weaviate/blob/main/tools/dev/grafana/dashboards/kubernetes.json) | Visualize cluster workload, usage and activity in Kubernetes                                                            | ![Cluster Workload in Kubernetes](./img/weaviate-sample-dashboard-kubernetes.png "Cluster Workload in Kubernetes") |
| [Importing Data Into Weaviate](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/importing.json)  | Visualize speed of import operations (including its components, such as object store, inverted index, and vector index) | ![Importing Data into Weaviate](./img/weaviate-sample-dashboard-importing.png "Importing Data Into Weaviate")      |
| [Object Operations](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/objects.json)               | Visualize speed of whole object operations, such as GET, PUT, etc.                                                      | ![Objects](./img/weaviate-sample-dashboard-objects.png "Objects")                                                  |
| [Vector Index](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/vectorindex.json)                | Visualize the current state, as well as operations on the HNSW vector index                                             | ![Vector Index](./img/weaviate-sample-dashboard-vector.png "Vector Index")                                         |
| [LSM Stores](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/lsm.json)                          | Get insights into the internals (including segments) of the various LSM stores within Weaviate                          | ![LSM Store](./img/weaviate-sample-dashboard-lsm.png "LSM Store")                                                  |
| [Startup](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/startup.json)                         | Visualize the startup process, including recovery operations                                                            | ![Startup](./img/weaviate-sample-dashboard-startup.png "Vector Index")                                             |
| [Usage](https://github.com/weaviate/weaviate/blob/master/tools/dev/grafana/dashboards/usage.json)                             | Obtain usage metrics, such as number of objects imported, etc.                                                          | ![Usage](./img/weaviate-sample-dashboard-usage.png "Usage")                                                        |
| [Aysnc index queue](https://github.com/weaviate/weaviate/blob/main/tools/dev/grafana/dashboards/index_queue.json)             | Observe index queue activity                                                                                            | ![Async index queue](./img/weaviate-sample-dashboard-async-queue.png "Async index queue")                          |

The dashboards above are not the only ones. The Weaviate repository holds a few more in [`tools/dev/grafana/dashboards`](https://github.com/weaviate/weaviate/tree/main/tools/dev/grafana/dashboards) — one JSON file each, importable straight into Grafana.

## Query profiling

For per-query performance analysis, Weaviate provides [query profiling](/weaviate/search/query-profile.md). Unlike Prometheus metrics which show aggregate performance, query profiling provides per-shard timing breakdowns for individual queries, which is useful for diagnosing specific slow queries.

## `nodes` API Endpoint

To get collection details programmatically, use the [`nodes`](/deploy/configuration/status.md#cluster-node-data) REST endpoint.

import APIOutputs from '/\_includes/rest/node-endpoint-info.mdx';

<APIOutputs />

## Questions and feedback

import DocsFeedback from '/\_includes/docs-feedback.mdx';

<DocsFeedback/>
