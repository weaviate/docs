Weaviate can also use an IAM role instead of access keys. Examples are IRSA on Amazon EKS, an ECS task role and an EC2 instance profile. To allow this, set `MODULES_AWS_USE_DEFAULT_CREDENTIALS=true` in the Weaviate environment. Weaviate then uses the [AWS SDK default credential chain](https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html) when it has no access keys.

Weaviate uses the first credentials it finds, in this order:

1. The `X-Aws-Access-Key` and `X-Aws-Secret-Key` request headers. These use only the `X-Aws-Session-Token` header, never the server's `AWS_SESSION_TOKEN`.
1. The `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` environment variables, or `AWS_ACCESS_KEY` and `AWS_SECRET_KEY`.
1. The default credential chain, only if `MODULES_AWS_USE_DEFAULT_CREDENTIALS` is `true`.

If only one of an access key and a secret key is set, Weaviate refuses the request.

:::caution Callers without keys use the server's IAM identity
With `MODULES_AWS_USE_DEFAULT_CREDENTIALS=true`, a request with no access keys calls AWS as the IAM identity of the Weaviate server. This applies when the request has no key headers and the server has no key environment variables. Keys that a caller sends still take precedence. So any user who can vectorize or generate with an AWS module can use the server's IAM permissions without their own credentials. Give that IAM role only the Bedrock or SageMaker permissions that Weaviate needs.
:::
