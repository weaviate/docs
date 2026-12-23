---
title: Rotational Quantization (RQ)
image: og/docs/configuration.jpg
# tags: ['configuration', 'compression', 'rq']
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Rq8bit from '/_includes/feature-notes/rq-8bit.mdx';
import Rq4bit from '/_includes/feature-notes/rq-4bit.mdx';
import Rq1bit from '/_includes/feature-notes/rq-1bit.mdx';
import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyCode from '!!raw-loader!/\_includes/code/howto/configure-rq/rq-compression-v4.py';
import GoV5Code from '!!raw-loader!/\_includes/code/howto/go/docs/configure/compression.rq_test.go';
import GoV6CompressionCode from '!!raw-loader!/\_includes/code/go-v6/compression_test.go';
import TSCode from '!!raw-loader!/\_includes/code/howto/configure-rq/rq-compression-v3.ts';
import JavaCode from '!!raw-loader!/\_includes/code/java-v6/src/test/java/ConfigureRQTest.java';
import CSharpCode from "!!raw-loader!/\_includes/code/csharp/ConfigureRQTest.cs";

import CompressionByDefault from '/\_includes/compression-by-default.mdx';

<CompressionByDefault/>

[**Rotational quantization (RQ)**](../../concepts/vector-quantization.md#rotational-quantization) is a fast vector compression technique that offers significant performance benefits. Three RQ variants are available in Weaviate:

- **8-bit RQ**: Up to 4x compression while retaining almost perfect recall (98-99% on most datasets). **Recommended** for most use cases.
- **4-bit RQ**: Up to 8x compression, roughly half the size of 8-bit RQ, and it depends on rescoring to reach comparable recall. Available for the `hnsw` index only.
- **1-bit RQ**: Close to 32x compression as dimensionality increases with moderate recall across various datasets.

## 8-bit RQ

<Rq8bit/>

[8-bit RQ](../../concepts/vector-quantization.md#8-bit-rq) provides up-to 4x compression while maintaining 98-99% recall in internal testing. It is the recommended quantization technique for most use cases.

### Enable compression for new collection

RQ can be enabled at collection creation time through the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START EnableRQ"
        endMarker="# END EnableRQ"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START EnableRQ"
        endMarker="// END EnableRQ"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START EnableRQ"
        endMarker="// END EnableRQ"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START EnableRQ"
        endMarker="// END EnableRQ"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START EnableRQ"
      endMarker="// END EnableRQ"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START EnableRQ"
      endMarker="// END EnableRQ"
      language="csharp"
    />
  </TabItem>
</Tabs>

### Enable compression for existing collection

On a flat index, RQ can only be enabled when you create the collection. For an existing collection that uses an HNSW index, enable RQ by updating the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START UpdateSchema"
        endMarker="# END UpdateSchema"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JS/TS">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START UpdateSchema"
        endMarker="// END UpdateSchema"
        language="ts"
      />
  </TabItem>
    <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START UpdateSchema"
      endMarker="// END UpdateSchema"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START UpdateSchema"
      endMarker="// END UpdateSchema"
      language="csharp"
    />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START 8BitUpdateSchema"
        endMarker="// END 8BitUpdateSchema"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START RQUpdateSchema"
        endMarker="// END RQUpdateSchema"
        language="go6"
      />
  </TabItem>
</Tabs>

## 4-bit RQ

<Rq4bit/>

4-bit RQ stores each dimension in 4 bits, which gives a smaller index than 8-bit RQ at some cost in accuracy. For sizes and trade-offs, see [4-bit RQ](../../concepts/vector-quantization.md#4-bit-rq).

:::note 4-bit RQ requires the `hnsw` index

A `dynamic` index uses 4-bit RQ only after it converts to HNSW. For the bit widths each index type accepts, see [RQ parameters](#rq-parameters).

:::

### Enable compression for new collection

4-bit RQ can be enabled at collection creation time through the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START 4BitEnableRQ"
        endMarker="# END 4BitEnableRQ"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START 4BitEnableRQ"
        endMarker="// END 4BitEnableRQ"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START 4BitEnableRQ"
        endMarker="// END 4BitEnableRQ"
        language="gov5"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START 4BitEnableRQ"
      endMarker="// END 4BitEnableRQ"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START 4BitEnableRQ"
      endMarker="// END 4BitEnableRQ"
      language="csharp"
    />
  </TabItem>
</Tabs>

### Enable compression for existing collection

4-bit RQ can also be enabled for an existing collection that is not yet compressed, by updating the collection definition. Weaviate re-encodes the existing vectors in the background.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START 4BitUpdateSchema"
        endMarker="# END 4BitUpdateSchema"
        language="py"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START 4BitUpdateSchema"
        endMarker="// END 4BitUpdateSchema"
        language="gov5"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START 4BitUpdateSchema"
      endMarker="// END 4BitUpdateSchema"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START 4BitUpdateSchema"
      endMarker="// END 4BitUpdateSchema"
      language="csharp"
    />
  </TabItem>
</Tabs>

## 1-bit RQ

<Rq1bit/>

[1-bit RQ](../../concepts/vector-quantization.md#1-bit-rq) is an quantization technique that provides close to 32x compression as dimensionality increases. 1-bit RQ serves as a more robust and accurate alternative to [BQ](./bq-compression.md) with only a slight performance trade-off. While more performant than PQ in terms of encoding time and distance calculations, 1-bit RQ typically offers slightly lower recall than well-tuned [PQ](./pq-compression.md).

### Enable compression for new collection

RQ can be enabled at collection creation time through the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START 1BitEnableRQ"
        endMarker="# END 1BitEnableRQ"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START 1BitEnableRQ"
        endMarker="// END 1BitEnableRQ"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START 1BitEnableRQ"
        endMarker="// END 1BitEnableRQ"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START 1BitEnableRQ"
        endMarker="// END 1BitEnableRQ"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START 1BitEnableRQ"
      endMarker="// END 1BitEnableRQ"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START 1BitEnableRQ"
      endMarker="// END 1BitEnableRQ"
      language="csharp"
    />
  </TabItem>
</Tabs>

### Enable compression for existing collection

On a flat index, RQ can only be enabled when you create the collection. For an existing collection that uses an HNSW index, enable RQ by updating the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START 1BitUpdateSchema"
        endMarker="# END 1BitUpdateSchema"
        language="py"
      />
  </TabItem>
    <TabItem value="ts" label="JS/TS">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START 1BitUpdateSchema"
        endMarker="// END 1BitUpdateSchema"
        language="ts"
      />
  </TabItem>
      <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START 1BitUpdateSchema"
        endMarker="// END 1BitUpdateSchema"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START RQ1BitUpdateSchema"
        endMarker="// END RQ1BitUpdateSchema"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START 1BitUpdateSchema"
      endMarker="// END 1BitUpdateSchema"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START 1BitUpdateSchema"
      endMarker="// END 1BitUpdateSchema"
      language="csharp"
    />
  </TabItem>
</Tabs>

## RQ parameters

To tune RQ, use these quantization and vector index parameters:

import RQParameters from '/\_includes/configuration/rq-compression-parameters.mdx' ;

<RQParameters />

RQ supports the `cosine`, `dot` and `l2-squared` distance metrics. From `v1.41`, Weaviate rejects a collection definition that enables RQ with the `hamming` or `manhattan` distance metric.

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START RQWithOptions"
        endMarker="# END RQWithOptions"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START RQWithOptions"
        endMarker="// END RQWithOptions"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START RQWithOptions"
        endMarker="// END RQWithOptions"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START RQWithOptions"
        endMarker="// END RQWithOptions"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaCode}
      startMarker="// START RQWithOptions"
      endMarker="// END RQWithOptions"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START RQWithOptions"
      endMarker="// END RQWithOptions"
      language="csharp"
    />
  </TabItem>
</Tabs>

<!--
:::note Maximum query performance

For maximum query performance with minimal recall impact, consider setting `rescoreLimit` to 0. This disables rescoring and can significantly boost QPS (queries per second) while only causing a very minor drop in recall.

:::
-->

## Additional considerations

### Multiple vector embeddings (named vectors)

import NamedVectorCompress from '/\_includes/named-vector-compress.mdx';

<NamedVectorCompress />

### Multi-vector embeddings (ColBERT, ColPali, etc.)

import MultiVectorCompress from '/\_includes/multi-vector-compress.mdx';

<MultiVectorCompress />

:::note Multi-vector performance
RQ supports multi-vector embeddings. On an `hnsw` index, each token vector is rounded up to a multiple of 64 dimensions, which may result in less than the nominal compression ratio for very short vectors. This is a technical limitation that may be addressed in future versions.
:::

## Further resources

- [Starter guides: Compression](/docs/weaviate/starter-guides/managing-resources/compression.mdx)
- [Reference: Vector index](/weaviate/config-refs/indexing/vector-index.mdx)
- [Concepts: Vector quantization](/docs/weaviate/concepts/vector-quantization.md)
- [Concepts: Vector index](/weaviate/concepts/indexing/vector-index.md)
- [Recipe: Compress vectors with rotational quantization](/weaviate/recipes/rotational-quantization.mdx)

## Questions and feedback

import DocsFeedback from '/\_includes/docs-feedback.mdx';

<DocsFeedback/>
