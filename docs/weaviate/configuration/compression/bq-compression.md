---
title: Binary Quantization (BQ)
image: og/docs/configuration.jpg
# tags: ['configuration', 'compression', 'bq']
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyCode from '!!raw-loader!/\_includes/code/howto/configure.bq-compression.py';
import TSCode from '!!raw-loader!/\_includes/code/howto/configure.bq-compression.ts';
import TSCodeBQOptions from '!!raw-loader!/\_includes/code/howto/configure.bq-compression.options.ts';
import GoV5Code from '!!raw-loader!/\_includes/code/howto/go/docs/configure/compression.bq_test.go';
import GoV6CompressionCode from '!!raw-loader!/\_includes/code/go-v6/compression_test.go';
import JavaV6Code from "!!raw-loader!/\_includes/code/java-v6/src/test/java/ConfigureBQTest.java";
import CSharpCode from "!!raw-loader!/\_includes/code/csharp/ConfigureBQTest.cs";

import CompressionByDefault from '/\_includes/compression-by-default.mdx';

<CompressionByDefault/>

[**Binary quantization (BQ)**](/weaviate/concepts/vector-quantization#binary-quantization) is a vector compression technique that can reduce the size of a vector.

To use BQ, enable it as shown below and add data to the collection.

<details>
  <summary>Additional information</summary>

- How to [set the index type](../../manage-collections/vector-config.mdx#set-vector-index-type)

</details>

## Enable compression for new collection

BQ can be enabled at collection creation time through the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START EnableBQ"
        endMarker="# END EnableBQ"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START EnableBQ"
        endMarker="// END EnableBQ"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START EnableBQ"
      endMarker="// END EnableBQ"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={GoV6CompressionCode}
      startMarker="// START EnableBQ"
      endMarker="// END EnableBQ"
      language="go6"
    />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaV6Code}
      startMarker="// START EnableBQ"
      endMarker="// END EnableBQ"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START EnableBQ"
      endMarker="// END EnableBQ"
      language="csharp"
    />
  </TabItem>
</Tabs>

## Enable compression for existing collection

import BqPostCreation from '/_includes/feature-notes/bq-post-creation.mdx';

<BqPostCreation/>

On a flat index, BQ can only be enabled when you create the collection. For an existing collection that uses an HNSW index, enable BQ by updating the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START UpdateSchema"
        endMarker="# END UpdateSchema"
        language="py"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START UpdateSchema"
        endMarker="// END UpdateSchema"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START BQUpdateSchema"
        endMarker="// END BQUpdateSchema"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaV6Code}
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
</Tabs>

## BQ parameters

The following parameters are available for BQ compression, under `vectorIndexConfig`:

import BQParameters from '/\_includes/configuration/bq-compression-parameters.mdx' ;

<BQParameters />

For example:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START BQWithOptions"
        endMarker="# END BQWithOptions"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCodeBQOptions}
        startMarker="// START BQWithOptions"
        endMarker="// END BQWithOptions"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
    <FilteredTextBlock
      text={GoV5Code}
      startMarker="// START BQWithOptions"
      endMarker="// END BQWithOptions"
      language="gov5"
    />
  </TabItem>
  <TabItem value="go" label="Go">
    <FilteredTextBlock
      text={GoV6CompressionCode}
      startMarker="// START BQWithOptions"
      endMarker="// END BQWithOptions"
      language="go6"
    />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaV6Code}
      startMarker="// START BQWithOptions"
      endMarker="// END BQWithOptions"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START BQWithOptions"
      endMarker="// END BQWithOptions"
      language="csharp"
    />
  </TabItem>
</Tabs>

## Additional considerations

### Multiple vector embeddings (named vectors)

import NamedVectorCompress from '/\_includes/named-vector-compress.mdx';

<NamedVectorCompress />

### Multi-vector embeddings (ColBERT, ColPali, etc.)

import MultiVectorCompress from '/\_includes/multi-vector-compress.mdx';

<MultiVectorCompress />

## Further resources

- [Starter guides: Compression](/docs/weaviate/starter-guides/managing-resources/compression.mdx)
- [Reference: Vector index](/weaviate/config-refs/indexing/vector-index.mdx)
- [Concepts: Vector quantization](/docs/weaviate/concepts/vector-quantization.md)
- [Concepts: Vector index](/weaviate/concepts/indexing/vector-index.md)

## Questions and feedback

import DocsFeedback from '/\_includes/docs-feedback.mdx';

<DocsFeedback/>
