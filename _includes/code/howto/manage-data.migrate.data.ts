import assert from 'assert'
// START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant // START TenantToTenant
import weaviate, { Collection, WeaviateClient } from '@weaviate/node'

let client_src: WeaviateClient,client_tgt: WeaviateClient;
let reviews_mt_tgt, reviews_mt_src;
// END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection  // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant // END TenantToTenant
// START CreateCollectionCollectionToCollection // START CollectionToCollection  // START CreateCollectionTenantToCollection  // START CollectionToTenant
let reviews_tgt, reviews_src;
// END CreateCollectionCollectionToCollection // END CollectionToCollection  // END CreateCollectionTenantToCollection  // END CollectionToTenant
// START CreateCollectionCollectionToTenant
// END TenantToTenant // END CreateCollectionCollectionToTenant
let agg_resp;

// START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant

client_src = await weaviate.connectToWeaviateCloud(
    process.env.WEAVIATE_URL!,  // Source instance URL
    { authCredentials: new weaviate.ApiKey(process.env.WEAVIATE_API_KEY!) }
)

// END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection  // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant

// The source is the preloaded demo data on the Weaviate Cloud cluster:
// WineReview, and WineReviewMT with tenant "tenantA".
// This script only reads from it, as other tests share it. All writes go to the target.


// ============================================================
// TEST - CHECK CLIENT CONNECTION
// ============================================================
assert.equal(true, await client_src.isReady())

// Expected object counts, from the source
const SRC_COUNT = await client_src.collections.use("WineReview").length()
const SRC_TENANT_A_COUNT = await client_src.collections.use("WineReviewMT").withTenant("tenantA").length()
assert.ok(SRC_COUNT > 0 && SRC_TENANT_A_COUNT > 0)

// Checks that migrated objects kept their source vector
async function assertVectorsCopied(collection: Collection) {
    const res = await collection.query.fetchObjects({ limit: 1, includeVector: true })
    assert.ok((res.objects[0].vectors.default as number[]).length > 0)
}


// START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant
client_tgt = await weaviate.connectToLocal({
    port: 8090,
    grpcPort: 50061,
})

// END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant

// ================================================================================
// ================================================================================
// ================================================================================


// START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant
async function createCollection(clientIn: WeaviateClient, collectionName: string, enableMt: boolean) {
    // END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection  // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant
    // START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant
    let reviews = clientIn.collections.create({
        name: collectionName,
        multiTenancy: {
            enabled: enableMt
        },
        // Additional settings not shown
        // END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection  // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant
        vectorizers: weaviate.configure.vectors.selfProvided(),
        properties: [
            {
                name: "review_body",
                dataType: weaviate.configure.dataType.TEXT,
                description: "Review body"
            },
            {
                name: "title",
                dataType: weaviate.configure.dataType.TEXT,
                description: "Name of the wine"
            },
            {
                name: "country",
                dataType: weaviate.configure.dataType.TEXT,
                description: "Originating country"
            },
            {
                name: "points",
                dataType: weaviate.configure.dataType.INT,
                description: "Review score in points"
            },
            {
                name: "price",
                dataType: weaviate.configure.dataType.NUMBER,
                description: "Listed price"
            }
        ]
        // START CreateCollectionCollectionToCollection  // START CreateCollectionTenantToCollection  // START CreateCollectionCollectionToTenant  // START CreateCollectionTenantToTenant
    })

    return reviews
}

// END CreateCollectionCollectionToCollection  // END CreateCollectionTenantToCollection  // END CreateCollectionCollectionToTenant  // END CreateCollectionTenantToTenant


// ================================================================================
// ================================================================================
// ================================================================================


// START CollectionToCollection  
reviews_src = client_src.collections.use("WineReview")
reviews_tgt = client_tgt.collections.use("WineReview")
// END CollectionToCollection   

// START CollectionToTenant

reviews_src = client_src.collections.use("WineReview")
reviews_mt_tgt = client_tgt.collections.use("WineReviewMT")
// END CollectionToTenant

// START CollectionToCollection  // START TenantToCollection  // START CollectionToTenant  // START TenantToTenant

async function migrateData(collection_src: Collection, collection_tgt: Collection) {
    // Count per call, so each migration in a script starts from zero
    const maxItems = await collection_src.length()
    let counter: number = 0
    let itemsToInsert = []

    for await (const item of collection_src.iterator({ includeVector: true })) {
        // Check if we've reached the maximum items
        if (counter >= maxItems) {
            console.log(`Reached maximum items limit of ${maxItems}`);
            break;
        }

        counter++;
        if (counter % 500 == 0)
            console.log(`Import: ${counter}`)

        let objectToInsert = {
            properties: item.properties,
            vectors: item.vectors.default,
            id: item.uuid,
        }

        // Add object to batching array
        itemsToInsert.push(objectToInsert)

        if (itemsToInsert.length == 500 || counter == maxItems) {
            const response = await collection_tgt.data.insertMany(itemsToInsert);

            // Stop on the first failed batch, so no object is silently lost
            if (response.hasErrors) {
                throw new Error(`Batch import failed: ${Object.values(response.errors)[0].message}`);
            }

            console.log(`Successfully imported batch of ${itemsToInsert.length} items`);
            itemsToInsert = [];
        }
    }
   
}
// END CollectionToCollection // END TenantToCollection  // END CollectionToTenant  // END TenantToTenant

// Delete existing collection at target if any
await client_tgt.collections.delete("WineReview")
await client_tgt.collections.delete("WineReviewMT")


// ============================================================
// TEST - CHECK CLASS DELETION
// ============================================================
assert.equal(false, await client_tgt.collections.exists("WineReview"))


// START CreateCollectionCollectionToCollection
reviews_tgt = await createCollection(client_tgt, "WineReview", false)
// END CreateCollectionCollectionToCollection


// # ============================================================
// # TEST - CHECK EMPTY CLASS CREATION
// # ============================================================
assert.equal(true, await client_tgt.collections.exists("WineReview"))
agg_resp = await reviews_tgt.aggregate.overAll({
    returnMetrics: reviews_tgt.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, 0)

// START CollectionToCollection

await migrateData(reviews_src, reviews_tgt)
// END CollectionToCollection


// # ============================================================
// # TEST - CHECK DATA MIGRATION
// # ============================================================
agg_resp = await reviews_tgt.aggregate.overAll({
    returnMetrics: reviews_tgt.metrics.aggregate('points').number(["count"])
})

assert.equal(agg_resp.totalCount, SRC_COUNT)
await assertVectorsCopied(reviews_tgt)

// coll_list = [reviews_src, reviews_tgt]
// resps = [r.query.near_text("Earthy but very drinkable", limit=1) for r in coll_list]
//assert.equal(resps[0].objects[0].uuid, resps[1].objects[0].uuid)

// Delete existing collection at target if any
await client_tgt.collections.delete("WineReview")


// # ============================================================
// # TEST - CHECK CLASS DELETION
// # ============================================================
assert.equal(false, await client_tgt.collections.exists("WineReview"))

reviews_tgt = null
// START CreateCollectionTenantToCollection
reviews_tgt = await createCollection(client_tgt, "WineReview", false)
// END CreateCollectionTenantToCollection


// ============================================================
// TEST - CHECK EMPTY CLASS CREATION
// ============================================================
assert.equal(true, await client_tgt.collections.exists("WineReview"))
agg_resp = await reviews_tgt.aggregate.overAll({
    returnMetrics: reviews_tgt.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, 0)


// START TenantToCollection

let reviews_src_tenant_a;

// END TenantToCollection

// START TenantToCollection
reviews_src = client_src.collections.use("WineReviewMT")
reviews_src_tenant_a = reviews_src.withTenant("tenantA")
reviews_tgt = client_tgt.collections.use("WineReview")

await migrateData(reviews_src_tenant_a, reviews_tgt)
// END TenantToCollection

// ============================================================
// TEST - CHECK DATA MIGRATION
// ============================================================
agg_resp = await reviews_tgt.aggregate.overAll({
    returnMetrics: reviews_tgt.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, SRC_TENANT_A_COUNT)
await assertVectorsCopied(reviews_tgt)

// let collList = [reviews_src_tenant_a, reviews_tgt]
// let resps = [r.query.near_text("Earthy but very drinkable",{ limit: 1}) for r in collList]
// assert.equal(resps[0].objects[0].uuid, resps[1].objects[0].uuid)


// # Delete existing collection at target if any
await client_tgt.collections.delete("WineReviewMT")


// ============================================================
// TEST - CHECK CLASS DELETION
// ============================================================
assert.equal(false, await client_tgt.collections.exists("WineReviewMT"))


// START CreateCollectionCollectionToTenant
reviews_mt_tgt = await createCollection(client_tgt, "WineReviewMT", true)
// END CreateCollectionCollectionToTenant


// START CreateTenants
let tenantsTgt = [
    { name: 'tenantA'},
    { name: 'tenantB'}
  ]

reviews_mt_tgt = client_tgt.collections.use("WineReviewMT")
await reviews_mt_tgt.tenants.create(tenantsTgt)
// END CreateTenants


// START CollectionToTenant

let reviews_tgt_tenant_a = reviews_mt_tgt.withTenant(tenantsTgt[0].name)
// END CollectionToTenant 

// # ============================================================
// # TEST - CHECK EMPTY CLASS CREATION
// # ============================================================
assert.equal(true, await client_tgt.collections.exists("WineReviewMT"))
reviews_tgt_tenant_a = reviews_mt_tgt.withTenant(tenantsTgt[0].name)
agg_resp = await reviews_tgt_tenant_a.aggregate.overAll({
    returnMetrics: reviews_tgt_tenant_a.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, 0)

// The tenant-to-collection step above pointed reviews_src at WineReviewMT
reviews_src = client_src.collections.use("WineReview")

// START CollectionToTenant
await migrateData(reviews_src, reviews_tgt_tenant_a)
// END CollectionToTenant 



// ============================================================
// TEST - CHECK DATA MIGRATION
// ============================================================
agg_resp = await reviews_tgt_tenant_a.aggregate.overAll({
    returnMetrics: reviews_tgt_tenant_a.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, SRC_COUNT)
await assertVectorsCopied(reviews_tgt_tenant_a)

// coll_list = [reviews_src, reviews_tgt_tenant_a]
// resps = [r.query.near_text("Earthy but very drinkable", limit=1) for r in coll_list]
// assert.equal(resps[0].objects[0].uuid, resps[1].objects[0].uuid)


// Delete existing collection at target if any
await client_tgt.collections.delete("WineReviewMT")


// ============================================================
// TEST - CHECK CLASS DELETION
// ============================================================
assert.equal(false, await client_tgt.collections.exists("WineReviewMT"))


// START CreateCollectionTenantToTenant
reviews_mt_tgt = await createCollection(client_tgt, "WineReviewMT", true)
// END CreateCollectionTenantToTenant


// // Re-create tenants
tenantsTgt = [
    { name: 'tenantA'},
    { name: 'tenantB'}
  ]


reviews_mt_tgt = client_tgt.collections.use("WineReviewMT")
await reviews_mt_tgt.tenants.create(tenantsTgt)
// END Re-create tenants


// ============================================================
// TEST - CHECK EMPTY CLASS CREATION
// ============================================================
assert.equal(true, await client_tgt.collections.exists("WineReviewMT"))
reviews_tgt_tenant_a = reviews_mt_tgt.withTenant(tenantsTgt[0].name)
agg_resp = await reviews_tgt_tenant_a.aggregate.overAll({
    returnMetrics: reviews_tgt.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, 0)

// START TenantToTenant
reviews_mt_src = client_src.collections.use("WineReviewMT")
reviews_mt_tgt = client_tgt.collections.use("WineReviewMT")

await migrateData(
    reviews_mt_src.withTenant("tenantA"),
    reviews_mt_tgt.withTenant("tenantA")
)
// END TenantToTenant


// ============================================================
// TEST - CHECK DATA MIGRATION
// ============================================================
agg_resp = await reviews_tgt_tenant_a.aggregate.overAll({
    returnMetrics: reviews_tgt_tenant_a.metrics.aggregate('points').number(["count"])
})
assert.equal(agg_resp.totalCount, SRC_TENANT_A_COUNT)
await assertVectorsCopied(reviews_tgt_tenant_a)

// coll_list = [reviews_src_tenant_a, reviews_tgt_tenant_a]
// resps = [r.query.near_text("Earthy but very drinkable", limit=1) for r in coll_list]
// assert.equal(resps[0].objects[0].uuid, resps[1].objects[0].uuid)

// Clean up the target only (shared with other tests in CI). The source is read-only.
for (const name of ["WineReview", "WineReviewMT"]) {
    await client_tgt.collections.delete(name)
}

// START CollectionToCollection  // START TenantToCollection  // START CollectionToTenant  // START TenantToTenant

await client_src.close()
await client_tgt.close()
// END CollectionToCollection  // END TenantToCollection  // END CollectionToTenant  // END TenantToTenant
