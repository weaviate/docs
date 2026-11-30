import assert from 'assert';

// ================================
// ===== INSTANTIATION-COMMON =====
// ================================

import weaviate from '@weaviate/node';

// The examples write to a local instance.
// No vectorizer is needed: the collections below store no vectors
const client = await weaviate.connectToLocal()

// Read-only source of the example objects: the preloaded JeopardyQuestion and
// JeopardyCategory demo collections on the Weaviate Cloud cluster.
// This script never writes to it, as other tests share it.
const demo = await weaviate.connectToWeaviateCloud(process.env.WEAVIATE_URL!, {
  authCredentials: new weaviate.ApiKey(process.env.WEAVIATE_API_KEY!),
})

const sfId = '00ff6900-e64f-5d94-90db-c8cfa3fc851b';  // "San Francisco" JeopardyQuestion
const usCitiesId = '20ffc68d-986b-5e71-a680-228dba18d7ef';  // "U.S. CITIES" JeopardyCategory
const museumsId = 'fec50326-dfa1-53c9-90e8-63d0240bd933';  // "MUSEUMS" JeopardyCategory

// Copies demo objects (UUID and the given properties) from the cloud cluster
// into the local collection of the same name
async function copyFromDemo(collectionName: string, ids: string[], props: string[]) {
  const objects = []
  for (const id of ids) {
    const obj = await demo.collections.use(collectionName).query.fetchObjectById(id, {
      returnProperties: props,
    })
    assert.ok(obj, `${collectionName} ${id} is missing on the demo cluster`)
    objects.push({ id, properties: obj.properties })
  }
  const resp = await client.collections.use(collectionName).data.insertMany(objects)
  assert.equal(resp.hasErrors, false)
}

// async function delProp(uuid: string, propName: string, className: string) {
//   const objectData = await client.data.getterById().withId(uuid).withClassName(className).do();
//   if (propName in objectData.properties)
//     delete objectData.properties[propName];
//   // Works even though "updater" semantics should only update the specified fields, and [propName] will be missing;
//   // i.e. there's no client.data_object.replace equivalent in the TypeScript client. Waiting on response from Parker.
//   // From https://weaviate-python-client.readthedocs.io/en/stable/weaviate.data.html#weaviate.data.DataObject.update:
//   // "Overwrites only the specified fields, the unspecified ones remain unchanged." TODO rm
//   await client.data.updater().withId(uuid).withClassName(className).withProperties(objectData.properties).do();
// }

/* Use the Python example to load the data. Left this TS stub code here in case we want to show that part.
import jeopardy1k from './jeopardy_1k.json' assert { type: 'json' };

const categories = new Set(jeopardy1k.map(q => q.Category));

const jeopardyCategoryClass = {
  class: 'JeopardyCategory',
  description: 'A Jeopardy! category',
};
const jeopardyQuestionClass = {
  class: 'JeopardyQuestion',
  description: 'A Jeopardy! question',
  properties: [
    { name: 'question' , dataType: ['text'] },
    { name: 'answer', dataType: ['text'] },
    {
      name: 'hasCategory',
      dataType: ['JeopardyCategory'],
      description: 'The category of the question',
    },
  ],
  vectorizer: 'text2vec-openai',
};

await client
  .schema
  .classCreator()
  .withClass(jeopardyCategoryClass)
  .withClass(jeopardyQuestionClass)
  .do();

// Import the categories

// Import the questions
*/



// ===========================================================
// ===== Define classes in the schema and upload dataset =====
// ===========================================================

/* PREP */
// Clean slate (the question collection references the category collection)
await client.collections.delete('JeopardyQuestion')
await client.collections.delete('JeopardyCategory')

await client.collections.create({
  name: 'JeopardyCategory',
  properties: [{ name: 'title', dataType: 'text' }],
})

{
// START CrossRefDefinition
await client.collections.create({
  name: 'JeopardyQuestion',
  properties: [
        { name: 'question' , dataType: 'text' },
        { name: 'answer', dataType: 'text' }
      ],
  // highlight-start
  references: [{
    name: 'hasCategory',
    targetCollection: 'JeopardyCategory',
  }]
  // highlight-end
})
// END CrossRefDefinition
}

// Objects for the examples below, copied from the demo data
await copyFromDemo('JeopardyCategory', [usCitiesId], ['title'])
await copyFromDemo('JeopardyQuestion', [sfId], ['question', 'answer'])

// Returns the UUIDs that a question's hasCategory property points to
async function categoryRefs(questionId: string) {
  const obj = await client.collections.use('JeopardyQuestion').query.fetchObjectById(questionId, {
    returnReferences: [{ linkOn: 'hasCategory' }],
  })
  return (obj?.references?.hasCategory?.objects ?? []).map((o) => o.uuid).sort()
}


// =================================
// ===== Add one-way cross-ref =====
// =================================

{
const categoryObjectId = usCitiesId
const questionObjectId = sfId
// START OneWay
const jeopardy = client.collections.use('JeopardyQuestion')

// highlight-start
await jeopardy.data.referenceAdd({
  fromProperty: 'hasCategory',
  fromUuid: questionObjectId,
  to: categoryObjectId,
})
// highlight-end
// END OneWay
}
assert.deepEqual(await categoryRefs(sfId), [usCitiesId])

// // Test
// let sf = await client.data.getterById().withClassName('JeopardyQuestion').withId(sfId).do();
// assert.equal(sf.class, 'JeopardyQuestion');
// assert((sf.properties['hasCategory'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyCategory/${usCitiesId}`));
// // End test



// =================================
// ===== ObjectWithCrossRef =====
// =================================

// let response;
// const obj_uuid = 'f7344d30-7fe4-54dd-a233-fcccd4379d5c'

// Delete the object if it exists
// try {
//   await client.data.deleter().withId(obj_uuid).do();
// } catch (e) {
//   console.log('Object not found, skipping deletion.');
// }
let objectWithCrossRefId = ''
{
const categoryId = usCitiesId
// START ObjectWithCrossRef
const questions = client.collections.use('JeopardyQuestion')

const dataObject = {'question': 'This city is home to the Space Needle', 'answer': 'Seattle'}

const response = await questions.data.insert({
  properties: dataObject,
  // highlight-start
  references: {
    'hasCategory': categoryId  // e.g. {'hasCategory': '583876f3-e293-5b5b-9839-03f455f14575'}
  }
   // highlight-end
})

console.log('UUID: ', response)
// END ObjectWithCrossRef
objectWithCrossRefId = response
}
assert.deepEqual(await categoryRefs(objectWithCrossRefId), [usCitiesId])

// The two-way examples re-create both collections
await client.collections.delete('JeopardyQuestion')
await client.collections.delete('JeopardyCategory')

// // Test
// let q_obj = await client.data.getterById().withClassName('JeopardyQuestion').withId(obj_uuid).do();
// assert.equal(q_obj.class, 'JeopardyQuestion');
// assert((q_obj.properties['hasCategory'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyCategory/583876f3-e293-5b5b-9839-03f455f14575`));
// // End test


// =======================================
// ===== Add bidirectional cross-ref =====
// =======================================

// Delete any existing cross-references from the source and target objects
// await delProp(sfId, 'hasCategory', 'JeopardyQuestion');
// await delProp(usCitiesId, 'hasQuestion', 'JeopardyCategory');

{
// START Collections TwoWay Category1
const category = await client.collections.create({
  name: "JeopardyCategory",
  description: "A Jeopardy! category",
  properties: [
    { name: "title", dataType: "text" }
  ]
})
// END Collections TwoWay Category1
}

{
// START Collections TwoWay Question
const jeopardyQuestionCollection = await client.collections.create({
  name: 'JeopardyQuestion',
  properties: [
    { name: 'question' , dataType: 'text' },
    { name: 'answer', dataType: 'text' }
  ],
  // highlight-start
  references: [{
    name: 'hasCategory',
    targetCollection: 'JeopardyCategory'
  }]
  // highlight-end
})
// END Collections TwoWay Question
}

{
// START Collections TwoWay Category2
// Add the "hasQuestion" cross-reference property to the JeopardyCategory collection
const category = client.collections.use('JeopardyCategory')

// highlight-start
await category.config.addReference({
  name: 'hasQuestion',
  targetCollection: 'JeopardyQuestion'
})
// highlight-end
// END Collections TwoWay Category2
}

// Objects for the examples below, copied from the demo data
await copyFromDemo('JeopardyCategory', [usCitiesId, museumsId], ['title'])
await copyFromDemo('JeopardyQuestion', [sfId], ['question', 'answer'])

{
let questionObjectId = sfId
let catogoryObjectId = usCitiesId
// TwoWay TS
// For the "San Francisco" JeopardyQuestion object, add a cross-reference to the "U.S. CITIES" JeopardyCategory object
const questions = client.collections.use("JeopardyQuestion")

// highlight-start
await questions.data.referenceAdd({
    fromUuid: questionObjectId,
    fromProperty: 'hasCategory',
    to: catogoryObjectId
})
// highlight-end

// For the "U.S. CITIES" JeopardyCategory object, add a cross-reference to "San Francisco"
const category = client.collections.use("JeopardyCategory")

// highlight-start
await category.data.referenceAdd({
    fromUuid: catogoryObjectId,
    fromProperty: 'hasQuestion',
    to: questionObjectId
})
// highlight-end
// END TwoWay TS
}
assert.deepEqual(await categoryRefs(sfId), [usCitiesId])
{
  const usCities = await client.collections.use('JeopardyCategory').query.fetchObjectById(usCitiesId, {
    returnReferences: [{ linkOn: 'hasQuestion' }],
  })
  assert.deepEqual(usCities?.references?.hasQuestion?.objects.map((o) => o.uuid), [sfId])
}

// Test
// sf = await client.data.getterById().withClassName('JeopardyQuestion').withId(sfId).do();
// const usCities = await client.data.getterById().withClassName('JeopardyCategory').withId(usCitiesId).do();
// assert.equal(sf.class, 'JeopardyQuestion');
// assert.equal(usCities.class, 'JeopardyCategory');
// assert((sf.properties['hasCategory'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyCategory/${usCitiesId}`));
// assert((usCities.properties['hasQuestion'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyQuestion/${sfId}`));
// End test


// ===================================
// ===== Add multiple cross-refs =====
// ===================================

// Delete any existing cross-references from the source object
// await delProp(sfId, 'hasCategory', 'JeopardyQuestion');
{
let questionObjectId = sfId // question id 1
let catogoryObjectId1 = usCitiesId // category id 1
let catogoryObjectId2 = museumsId // category id 2
// Multiple TS
const questions = client.collections.use("JeopardyQuestion")

// highlight-start
await questions.data.referenceAddMany(
// highlight-end
  [{
    fromUuid: questionObjectId,
    fromProperty: 'hasCategory',
    to: catogoryObjectId1
  },{
    fromUuid: questionObjectId,
    fromProperty: 'hasCategory',
    to: catogoryObjectId2
  }]
)
// END Multiple TS
}
assert.ok((await categoryRefs(sfId)).includes(museumsId))
// Test
// sf = await client.data.getterById().withClassName('JeopardyQuestion').withId(sfId).do();
// assert.equal(sf.class, 'JeopardyQuestion');
// // .withConsistencyLevel('ALL') above prevents test flakiness
// assert((sf.properties['hasCategory'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyCategory/${usCitiesId}`));
// assert((sf.properties['hasCategory'] as object[]).find(xref => xref['href'] === `/v1/objects/JeopardyCategory/${museumsId}`));
// End test

// =============================
// ===== Read cross-refs =====
// =============================

// ReadCrossRef
const questions = client.collections.use("JeopardyQuestion")

const response = await questions.query.fetchObjects({ // Or `hybrid`, `nearText`, etc.
  limit: 2,
  // highlight-start
  returnReferences: [{
    linkOn: 'hasCategory',
    returnProperties: ['title']
  }]
  // highlight-end
})

response.objects.forEach(item =>
  console.log(JSON.stringify(item.references, null, 2))
)



// END ReadCrossRef

// =============================
// ===== Delete cross-refs =====
// =============================

{
let questionObjectId = sfId
let catogoryObjectId = museumsId
// Delete TS
// From the "San Francisco" JeopardyQuestion object, delete the "MUSEUMS" category cross-reference
const questions = client.collections.use("JeopardyQuestion")

// highlight-start
await questions.data.referenceDelete({
// highlight-end
  fromUuid: questionObjectId,
  fromProperty: 'hasCategory',
  to: catogoryObjectId
})
// END Delete TS
}
assert.ok(!(await categoryRefs(sfId)).includes(museumsId))

// Test
// sf = await client.data.getterById().withClassName('JeopardyQuestion').withId(sfId).do();
// console.log(JSON.stringify(sf, null, 2));
// assert.equal(sf.class, 'JeopardyQuestion');
// assert.deepEqual(sf.properties['hasCategory'], [{
//   beacon: `weaviate://localhost/JeopardyCategory/${usCitiesId}`,
//   href: `/v1/objects/JeopardyCategory/${usCitiesId}`,
// }]);
// End test

// =============================
// ===== Update cross-refs =====
// =============================
{
let questionObjectId = sfId
let catogoryObjectId = museumsId
// Update TS
// In the "San Francisco" JeopardyQuestion object, set the "hasCategory" cross-reference only to "MUSEUMS"
const questions = client.collections.use("JeopardyQuestion")

// highlight-start
await questions.data.referenceReplace({
// highlight-end
  fromUuid: questionObjectId,
  fromProperty: 'hasCategory',
  to: catogoryObjectId
})
// END Update TS
}
assert.deepEqual(await categoryRefs(sfId), [museumsId])

// Test
// sf = await client.data.getterById().withClassName('JeopardyQuestion').withId(sfId).do();
// console.log(JSON.stringify(sf, null, 2));
// assert.equal(sf.class, 'JeopardyQuestion');
// assert.deepEqual(sf.properties['hasCategory'], [{
//   beacon: `weaviate://localhost/JeopardyCategory/${museumsId}`,
//   href: `/v1/objects/JeopardyCategory/${museumsId}`,
// }]);
// End test

// Clean up the local instance (other tests on it use the same collection names)
await client.collections.delete('JeopardyQuestion')
await client.collections.delete('JeopardyCategory')
await client.close()
await demo.close()
