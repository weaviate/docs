using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Weaviate.Client;
using Weaviate.Client.Models;
using Xunit;

namespace WeaviateProject.Tests;

public class ManageCollectionsMigrateDataTest : IAsyncLifetime
{
    private static WeaviateClient clientSrc;
    private static WeaviateClient clientTgt;
    private const int DATASET_SIZE = 50;

    // Defines the schema structure for strong typing
    private class WineReviewModel
    {
        public string title { get; set; }
        public string review_body { get; set; }
        public string country { get; set; }
        public int? points { get; set; }
        public double? price { get; set; }
    }

    public async Task InitializeAsync()
    {
        clientSrc = await Connect.Local(restPort: 8080, grpcPort: 50051);
        clientTgt = await Connect.Local(restPort: 8090, grpcPort: 50061);

        // Ensure clean state for source collections
        if (await clientSrc.Collections.Exists("WineReview"))
        {
            await clientSrc.Collections.Delete("WineReview");
        }
        if (await clientSrc.Collections.Exists("WineReviewMT"))
        {
            await clientSrc.Collections.Delete("WineReviewMT");
        }

        await CreateCollection(clientSrc, "WineReview", false);
        await CreateCollection(clientSrc, "WineReviewMT", true);

        var wineReview = clientSrc.Collections.Use("WineReview");
        var wineReviewData = Enumerable
            .Range(0, DATASET_SIZE)
            .Select(i => new WineReviewModel
            {
                title = $"Review {i}",
                review_body = "Description...",
                price = 10.5 + i,
            })
            .ToArray();

        await wineReview.Data.InsertMany(wineReviewData);

        var wineReviewMT = clientSrc.Collections.Use("WineReviewMT");
        await wineReviewMT.Tenants.Create(["tenantA"]);
        await wineReviewMT.WithTenant("tenantA").Data.InsertMany(wineReviewData);
    }

    public async Task DisposeAsync()
    {
        await clientSrc.Collections.DeleteAll();
        await clientTgt.Collections.DeleteAll();
    }

    // START CreateCollectionCollectionToCollection // START CreateCollectionCollectionToTenant // START CreateCollectionTenantToCollection // START CreateCollectionTenantToTenant
    private static async Task<CollectionClient> CreateCollection(
        WeaviateClient clientIn,
        string collectionName,
        bool enableMt
    )
    {
        // END CreateCollectionCollectionToCollection // END CreateCollectionCollectionToTenant // END CreateCollectionTenantToCollection // END CreateCollectionTenantToTenant
        if (await clientIn.Collections.Exists(collectionName))
        {
            await clientIn.Collections.Delete(collectionName);
        }
        // START CreateCollectionCollectionToCollection // START CreateCollectionCollectionToTenant // START CreateCollectionTenantToCollection // START CreateCollectionTenantToTenant
        return await clientIn.Collections.Create(
            new CollectionCreateParams
            {
                Name = collectionName,
                MultiTenancyConfig = new MultiTenancyConfig { Enabled = enableMt },
                VectorConfig = Configure.Vector("default", v => v.Text2VecTransformers()),
                Properties =
                [
                    Property.Text("review_body"),
                    Property.Text("title"),
                    Property.Text("country"),
                    Property.Int("points"),
                    Property.Number("price"),
                ],
            }
        );
    }

    // END CreateCollectionCollectionToCollection // END CreateCollectionCollectionToTenant // END CreateCollectionTenantToCollection // END CreateCollectionTenantToTenant
    // START CollectionToCollection // START TenantToCollection // START CollectionToTenant // START TenantToTenant
    private async Task MigrateData<T>(
        CollectionClient collectionSrc,
        CollectionClient collectionTgt
    )
    {
        Console.WriteLine("Starting data migration...");

        var batch = new List<BatchInsertRequest>();
        var migrated = 0;

        // Page through every source object with the cursor
        await foreach (var obj in collectionSrc.Iterator(includeVectors: true))
        {
            // Deserialize the inner properties Dictionary to the POCO type
            var json = JsonSerializer.Serialize(obj.Properties);
            var typedObj = JsonSerializer.Deserialize<T>(json);
            if (typedObj == null)
            {
                continue;
            }

            // Keep the source UUID and vectors
            batch.Add(BatchInsertRequest.Create(typedObj, obj.UUID, obj.Vectors));

            if (batch.Count == 500)
            {
                migrated += await InsertBatch(collectionTgt, batch);
                batch.Clear();
            }
        }

        if (batch.Count > 0)
        {
            migrated += await InsertBatch(collectionTgt, batch);
        }

        Console.WriteLine($"Data migration complete. Migrated {migrated} objects.");
    }

    // Insert one batch and fail if any object in it was not inserted
    private static async Task<int> InsertBatch(
        CollectionClient collectionTgt,
        List<BatchInsertRequest> batch
    )
    {
        var result = await collectionTgt.Data.InsertMany(batch);
        if (result.HasErrors)
        {
            var errors = result.Errors.ToList();
            throw new InvalidOperationException(
                $"{errors.Count} of {batch.Count} objects failed to insert. First error: {errors[0].Message}"
            );
        }
        return result.Count;
    }

    // END CollectionToCollection // END TenantToCollection // END CollectionToTenant // END TenantToTenant

    private async Task<bool> VerifyMigration(CollectionClient collectionTgt, int expectedCount)
    {
        // Verification modified because InsertMany generates NEW IDs.
        // We check if the total count matches and if a sample query works.
        var countResult = await collectionTgt.Aggregate.OverAll(totalCount: true);

        if (countResult.TotalCount != expectedCount)
        {
            Console.WriteLine(
                $"Count mismatch. Expected {expectedCount}, found {countResult.TotalCount}"
            );
            return false;
        }

        var sample = await collectionTgt.Query.FetchObjects(limit: 1);
        if (sample.Objects.Count == 0 || !sample.FirstOrDefault().Properties.ContainsKey("title"))
        {
            Console.WriteLine("Data verification failed. Properties missing.");
            return false;
        }

        Console.WriteLine("Verification successful!");
        return true;
    }

    // START CreateCollectionCollectionToCollection
    private async Task CreateCollectionToCollection()
    {
        await CreateCollection(clientTgt, "WineReview", false);
    }

    // END CreateCollectionCollectionToCollection

    [Fact]
    // START CollectionToCollection
    public async Task TestCollectionToCollection()
    {
        await CreateCollectionToCollection();

        var reviewsSrc = clientSrc.Collections.Use("WineReview");
        var reviewsTgt = clientTgt.Collections.Use("WineReview");

        // Pass the Type to the generic method
        // END CollectionToCollection
        await MigrateData<WineReviewModel>(reviewsSrc, reviewsTgt);

        Assert.True(await VerifyMigration(reviewsTgt, DATASET_SIZE));
        // START CollectionToCollection
    }

    // END CollectionToCollection

    // START CreateCollectionTenantToCollection
    private async Task CreateTenantToCollection()
    {
        await CreateCollection(clientTgt, "WineReview", false);
    }

    // END CreateCollectionTenantToCollection

    [Fact]
    // START TenantToCollection
    public async Task TestTenantToCollection()
    {
        await CreateTenantToCollection();

        var reviewsSrc = clientSrc.Collections.Use("WineReviewMT");
        var reviewsTgt = clientTgt.Collections.Use("WineReview");
        var reviewsSrcTenantA = reviewsSrc.WithTenant("tenantA");

        await MigrateData<WineReviewModel>(reviewsSrcTenantA, reviewsTgt);

        // END TenantToCollection
        Assert.True(await VerifyMigration(reviewsTgt, DATASET_SIZE));
        // START TenantToCollection
    }

    // END TenantToCollection

    // START CreateCollectionCollectionToTenant
    private async Task CreateCollectionToTenant()
    {
        await CreateCollection(clientTgt, "WineReviewMT", true);
    }

    // END CreateCollectionCollectionToTenant

    // START CreateTenants // START CreateCollectionTenantToTenant
    private async Task CreateTenants()
    {
        var reviewsMtTgt = clientTgt.Collections.Use("WineReviewMT");

        var tenantsTgt = new[]
        {
            new Tenant { Name = "tenantA" },
            new Tenant { Name = "tenantB" },
        };
        await reviewsMtTgt.Tenants.Create(tenantsTgt);
    }

    // END CreateTenants // END CreateCollectionTenantToTenant

    [Fact]
    // START CollectionToTenant
    public async Task TestCollectionToTenant()
    {
        await CreateCollectionToTenant();
        await CreateTenants();

        var reviewsMtTgt = clientTgt.Collections.Use("WineReviewMT");
        var reviewsSrc = clientSrc.Collections.Use("WineReview");

        var reviewsTgtTenantA = reviewsMtTgt.WithTenant("tenantA");

        await MigrateData<WineReviewModel>(reviewsSrc, reviewsTgtTenantA);
        // END CollectionToTenant

        Assert.True(await VerifyMigration(reviewsTgtTenantA, DATASET_SIZE));
        // START CollectionToTenant
    }

    // END CollectionToTenant

    // START CreateCollectionTenantToTenant
    private async Task CreateTenantToTenant()
    {
        await CreateCollection(clientTgt, "WineReviewMT", true);
    }

    // END CreateCollectionTenantToTenant

    [Fact]
    // START TenantToTenant
    public async Task TestTenantToTenant()
    {
        await CreateTenantToTenant();
        await CreateTenants();

        var reviewsMtSrc = clientSrc.Collections.Use("WineReviewMT");
        var reviewsMtTgt = clientTgt.Collections.Use("WineReviewMT");
        var reviewsSrcTenantA = reviewsMtSrc.WithTenant("tenantA");
        var reviewsTgtTenantA = reviewsMtTgt.WithTenant("tenantA");

        await MigrateData<WineReviewModel>(reviewsSrcTenantA, reviewsTgtTenantA);
        // END TenantToTenant

        Assert.True(await VerifyMigration(reviewsTgtTenantA, DATASET_SIZE));
        // START TenantToTenant
    }
    // END TenantToTenant
}
