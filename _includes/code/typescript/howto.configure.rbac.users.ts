import assert from 'assert'
import weaviate, { type WeaviateClient } from '@weaviate/node'
// START AdminClient

// Connect to Weaviate as root user
const client: WeaviateClient = await weaviate.connectToLocal({
    // END AdminClient
    // Use custom port defined in tests/docker-compose-rbac.yml (without showing the user)
        port: 8580,
        grpcPort: 50551, 
        // START AdminClient
        authCredentials: new weaviate.ApiKey("root-user-key")
})
// END AdminClient
// START CreateUser
let userApiKey 
// END CreateUser

userApiKey = await client.users.db.delete("custom-user")

// START CreateUser
userApiKey = await client.users.db.create("custom-user")
console.log(userApiKey)
// END CreateUser
assert.equal((userApiKey.length > 0), true)

// START RotateApiKey
let newApiKey
newApiKey = await client.users.db.rotateKey("custom-user")
console.log(newApiKey)
// END RotateApiKey
assert.equal( (newApiKey.length > 0) && (newApiKey != userApiKey), true)

// START DeactivateUser
await client.users.db.deactivate("custom-user")
// END DeactivateUser
assert.equal((await client.users.db.byName("custom-user")).active, false)

// START ActivateUser
await client.users.db.activate("custom-user")
// END ActivateUser
assert.equal((await client.users.db.byName("custom-user")).active, true)

// START DeactivateAndRevokeKey
await client.users.db.deactivate("custom-user", { revokeKey: true })
// END DeactivateAndRevokeKey
assert.equal((await client.users.db.byName("custom-user")).active, false)

// Activate the user again and issue a new key, as the old one was revoked
await client.users.db.activate("custom-user")
const oldKeyResponse = await fetch("http://localhost:8580/v1/users/own-info", {
    headers: { Authorization: `Bearer ${newApiKey}` },
})
assert.equal(oldKeyResponse.status, 401)
newApiKey = await client.users.db.rotateKey("custom-user")
assert.equal((await client.users.db.byName("custom-user")).active, true)

const { permissions } = weaviate

const collectionPermissions = [
    permissions.collections({
        collection: "TargetCollection*", 
        read_config: true, 
        create_collection: true
    }),
    permissions.data({
        collection: "TargetCollection*", 
        read: true, 
        create: true}),
]

await client.roles.delete("testRole")
await client.roles.create("testRole", collectionPermissions)

// START AssignRole
await client.users.db.assignRoles(["testRole", "viewer"], "custom-user")
// END AssignRole

assert.equal((Object.keys(await client.users.getAssignedRoles("custom-user")).some(
    role => role == "testRole"
)), true)

assert.equal((Object.keys(await client.users.getAssignedRoles("custom-user")).some(
    role => role == "viewer"
)), true)

// START ListAllUsers
console.log(await client.users.db.listAll())
// END ListAllUsers

// START ListUserRoles
let userRoles = await client.users.db.getAssignedRoles("custom-user")

for (const [role, value] of Object.entries(userRoles)) {
    console.log(role)
}
// END ListUserRoles
assert.equal((Object.keys(await client.users.db.getAssignedRoles("custom-user")).some(
    role => role == "testRole"
)), true)
assert.equal((Object.keys(await client.users.db.getAssignedRoles("custom-user")).some(
    role => role == "viewer"
)), true)

// START RevokeRoles
await client.users.db.revokeRoles("testRole", "custom-user")
// END RevokeRoles
assert.equal((Object.keys(await client.users.db.getAssignedRoles("custom-user")).some(
    role => role == "testRole"
)), false)

// START DeleteUser
await client.users.db.delete("custom-user")
// END DeleteUser
assert(
    !(await client.users.db.listAll()).some(user => user.id === "custom-user"),
    "custom-user not deleted"
  )

client.close()
