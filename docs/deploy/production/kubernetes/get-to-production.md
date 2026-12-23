---
title: "Kubernetes: Getting to production"
sidebar_label: Getting to production
description: This guide shows how to get a Weaviate Kubernetes deployment production-ready.
---

Are you ready to deploy and test Weaviate on a self-managed K8s (Kubernetes) cluster? This guide shows how to validate Weaviate’s capabilities in your enterprise environment.

At the end of this guide, expect to have:

- A configured Helm-based deployment and networking setup
- Basic scaling, persistent storage, and resource management
- TLS, RBAC, and security best practices implemented
- Monitoring, logging, and backup strategies enabled

### Prerequisites

Before beginning, ensure that you have the following:

- Basic Kubernetes and containerization conceptual knowledge
- Basic experience with Helm and `kubectl`
- A running Kubernetes cluster with Weaviate installed
- `kubectl` installed
- Helm installed
<!-- TODO[g-despot] This needs to be replaced with something else
:::note

Check out the Academy course [“Run Weaviate on Kubernetes”](https://docs.weaviate.io/academy/deployment/k8s) if you need assistance.

:::
-->

## Step 1: Configure your Helm Chart

- Use the official [Weaviate Helm chart](https://github.com/weaviate/weaviate-helm) for your installation:

```
  helm repo add weaviate https://weaviate.github.io/weaviate-helm
  helm install my-weaviate weaviate/weaviate
```

- Customize the values to fit your enterprise requirements (e.g., resource allocation, storage settings).
- Deploy the chart and verify pod health.

## Step 2: Network Security

- Configure an ingress controller to securely expose Weaviate.
- Enable TLS with a certificate manager and enforce TLS encryption for all client-server communication.
- Assign a domain name for external access.
- Implement RBAC or admin lists to restrict user access.

<details>
  <summary> An example of RBAC enabled on your Helm chart </summary>

The chart enables anonymous access by default. Weaviate does not start with both anonymous access and RBAC enabled, so turn anonymous access off. Users also need a way to log in, such as API keys or OIDC. This example maps one API key to each root user.

```yaml
authentication:
  anonymous_access:
    enabled: false
  apikey:
    enabled: true
    allowed_keys:
      - admin-user1-key
      - admin-user2-key
    users:
      - admin_user1
      - admin_user2

authorization:
  rbac:
    enabled: true
    root_users:
      - admin_user1
      - admin_user2
```

</details>

<details>
<summary> An example of admin lists implemented on your Helm chart (if not using RBAC)</summary>

Nest `admin_list` under `authorization`. Helm ignores a top-level `admin_list` key without an error, and the cluster stays open to anonymous users. Turn anonymous access off and give each listed user a way to log in. This example maps one API key to each listed user.

```yaml
authentication:
  anonymous_access:
    enabled: false
  apikey:
    enabled: true
    allowed_keys:
      - admin-plainText-API-Key
      - readOnly-plainText-API-Key
    users:
      - api-key-user-admin
      - api-key-user-readOnly

authorization:
  admin_list:
    enabled: true
    users:
      - api-key-user-admin
    read_only_users:
      - api-key-user-readOnly
```

[Admin List Configuration](/deploy/configuration/authorization.md#admin-list-kubernetes)

</details>

:::tip
Using an admin list will allow you to define your admin or read-only user/API-key pairs across all Weaviate resources. Whereas RBAC allows you more granular permissions by defining roles and assigning them to users either via API keys or OIDC.
:::

## Step 3: Scaling

- Implement horizontal scaling to ensure high availability:

```yaml
replicas: 3
```

:::caution More pods does not mean more copies of your data
`replicas` sets the number of Weaviate pods. It does not replicate your data. To keep a collection available when a node goes down, also set a [replication factor](/deploy/configuration/replication.md) of at least 3 on the collection.
:::

- Define CPU/memory limits and requests to optimize pod efficiency.

<details>
<summary> An example of defining CPU and memory limits and cores </summary>

```yaml
resources:
  requests:
    cpu: "500m"
    memory: "1Gi"
  limits:
    cpu: "2"
    memory: "4Gi"
```

</details>

## Step 4: Monitoring and Logging

- Use Prometheus and Grafana to collect and analyze performance metrics.
- Implement alerting for issue resolution.

<details>
<summary> An example of enabling service monitoring </summary>

```yaml
env:
  PROMETHEUS_MONITORING_ENABLED: true

serviceMonitor:
  enabled: true
  interval: 30s
  scrapeTimeout: 10s
```

</details>

## Step 5: Upgrades and Backups

- Use the rolling update strategy used by Helm to minimize downtime.

<details>
<summary> An example of configuring the rolling update strategy.</summary>

```yaml
updateStrategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 0
```

</details>

- Test new Weaviate versions before deploying into production.
- Implement disaster recovery procedures to ensure that data is restored quickly.

### Conclusion

Voila! You now have a deployment that is _somewhat_ ready for production. Your next step will be to complete the self-assessment and identify any gaps.

### Next Steps: [Production Readiness Self-Assessment](./production-readiness.md)

## Questions and feedback

import DocsFeedback from '/\_includes/docs-feedback.mdx';

<DocsFeedback/>
