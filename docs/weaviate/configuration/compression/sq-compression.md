---
title: Scalar Quantization (SQ)
image: og/docs/configuration.jpg
# tags: ['configuration', 'compression', 'sq']
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyCode from '!!raw-loader!/\_includes/code/howto/configure-sq/sq-compression-v4.py';
import TSCode from '!!raw-loader!/\_includes/code/howto/configure-sq/sq-compression-v3.ts';
import TSCodeSQOptions from '!!raw-loader!/\_includes/code/howto/configure-sq/sq-compression.options-v3.ts';
import GoV5Code from '!!raw-loader!/\_includes/code/howto/go/docs/configure/compression.sq_test.go';
import GoV6CompressionCode from '!!raw-loader!/\_includes/code/go-v6/compression_test.go';
import JavaV6Code from "!!raw-loader!/\_includes/code/java-v6/src/test/java/ConfigureSQTest.java";
import CSharpCode from "!!raw-loader!/\_includes/code/csharp/ConfigureSQTest.cs";

import CompressionByDefault from '/\_includes/compression-by-default.mdx';

<CompressionByDefault/>

[**Scalar quantization (SQ)**](/weaviate/concepts/vector-quantization#scalar-quantization) is a vector compression technique that can reduce the size of a vector.

To use SQ, enable it in the collection definition.

## Enable compression for new collection

:::info SQ on a new collection requires `ASYNC_INDEXING`
SQ trains and starts to compress once a shard holds more vectors than the [training limit](#sq-parameters), which requires [asynchronous indexing](/weaviate/config-refs/indexing/vector-index.mdx#asynchronous-indexing). Without it, load your data first, then [enable SQ on the existing collection](#enable-compression-for-existing-collection).
:::

SQ can be enabled at collection creation time through the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START EnableSQ"
        endMarker="# END EnableSQ"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START EnableSQ"
        endMarker="// END EnableSQ"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START EnableSQ"
        endMarker="// END EnableSQ"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START EnableSQ"
        endMarker="// END EnableSQ"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaV6Code}
      startMarker="// START EnableSQ"
      endMarker="// END EnableSQ"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START EnableSQ"
      endMarker="// END EnableSQ"
      language="csharp"
    />
  </TabItem>
</Tabs>

## Enable compression for existing collection

import SqPostCreation from '/_includes/feature-notes/sq-post-creation.mdx';

<SqPostCreation/>

SQ can also be enabled for an existing collection by updating the collection definition:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START UpdateSchema"
        endMarker="# END UpdateSchema"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCode}
        startMarker="// START UpdateSchema"
        endMarker="// END UpdateSchema"
        language="ts"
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
        startMarker="// START SQUpdateSchema"
        endMarker="// END SQUpdateSchema"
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

## SQ parameters

To tune SQ, set these `vectorIndexConfig` parameters.

import SQParameters from '/\_includes/configuration/sq-compression-parameters.mdx' ;

<SQParameters />

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
      <FilteredTextBlock
        text={PyCode}
        startMarker="# START SQWithOptions"
        endMarker="# END SQWithOptions"
        language="py"
      />
  </TabItem>
  <TabItem value="ts" label="JavaScript/TypeScript">
      <FilteredTextBlock
        text={TSCodeSQOptions}
        startMarker="// START SQWithOptions"
        endMarker="// END SQWithOptions"
        language="ts"
      />
  </TabItem>
  <TabItem value="gov5" label="Go (v5)">
      <FilteredTextBlock
        text={GoV5Code}
        startMarker="// START SQWithOptions"
        endMarker="// END SQWithOptions"
        language="gov5"
      />
  </TabItem>
  <TabItem value="go" label="Go">
      <FilteredTextBlock
        text={GoV6CompressionCode}
        startMarker="// START SQWithOptions"
        endMarker="// END SQWithOptions"
        language="go6"
      />
  </TabItem>
  <TabItem value="java" label="Java">
    <FilteredTextBlock
      text={JavaV6Code}
      startMarker="// START SQWithOptions"
      endMarker="// END SQWithOptions"
      language="java"
    />
  </TabItem>
  <TabItem value="csharp" label="C#">
    <FilteredTextBlock
      text={CSharpCode}
      startMarker="// START SQWithOptions"
      endMarker="// END SQWithOptions"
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
