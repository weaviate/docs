# How-to: Manage collections -> Inverted index -> Tokenizer user dictionary
# Requires the weaviate-client release that includes weaviate/weaviate-python-client#2290,
# Weaviate >= 1.38.8 for kagome_ja, and ENABLE_TOKENIZER_KAGOME_JA=true on the server
# (set in tests/docker-compose-anon.yml).
import weaviate

client = weaviate.connect_to_local()

# Clean slate
client.collections.delete("Article")

# START CreateTokenizerUserDict
from weaviate.classes.config import Configure, Property, DataType, Tokenization

client.collections.create(
    "Article",
    # highlight-start
    inverted_index_config=Configure.inverted_index(
        tokenizer_user_dict=[
            Configure.tokenizer_user_dict(
                tokenizer=Tokenization.KAGOME_JA,
                # Map each term to how it should be split, with a space between tokens
                replacements={
                    "東京スカイツリー": "東京 スカイツリー",
                    "スカイツリー": "スカイツリー",  # Also keep the term whole on its own
                },
            ),
        ],
    ),
    # highlight-end
    properties=[
        Property(name="title", data_type=DataType.TEXT, tokenization=Tokenization.KAGOME_JA),
    ],
)
# END CreateTokenizerUserDict

# Test
articles = client.collections.use("Article")
user_dicts = articles.config.get().inverted_index_config.tokenizer_user_dict
assert user_dicts is not None and len(user_dicts) == 1
assert user_dicts[0].tokenizer == Tokenization.KAGOME_JA
assert {(r.source, r.target) for r in user_dicts[0].replacements} == {
    ("東京スカイツリー", "東京 スカイツリー"),
    ("スカイツリー", "スカイツリー"),
}

# Without the dictionary, kagome_ja splits スカイツリー into スカイ and ツリー ("tree"),
# so a search for ツリー would match. With it, スカイツリー stays one token.
articles.data.insert({"title": "東京スカイツリーに行きました"})
assert len(articles.query.bm25(query="スカイツリー").objects) == 1
assert len(articles.query.bm25(query="東京").objects) == 1
assert len(articles.query.bm25(query="ツリー").objects) == 0

# START UpdateTokenizerUserDict
from weaviate.classes.config import Reconfigure, Tokenization

articles = client.collections.use("Article")

articles.config.update(
    inverted_index_config=Reconfigure.inverted_index(
        # highlight-start
        # Replaces all of the collection's user dictionaries; pass [] to remove them
        tokenizer_user_dict=[
            Reconfigure.tokenizer_user_dict(
                tokenizer=Tokenization.KAGOME_JA,
                replacements={
                    "東京スカイツリー": "東京 スカイツリー",
                    "スカイツリー": "スカイツリー",
                    "東京タワー": "東京 タワー",
                },
            ),
        ],
        # highlight-end
    ),
)
# END UpdateTokenizerUserDict

# Test
user_dicts = articles.config.get().inverted_index_config.tokenizer_user_dict
assert user_dicts is not None
assert len(user_dicts[0].replacements) == 3

# START ReadTokenizerUserDict
articles = client.collections.use("Article")

config = articles.config.get()
for user_dict in config.inverted_index_config.tokenizer_user_dict or []:
    print(user_dict.tokenizer.value)
    for replacement in user_dict.replacements:
        print(f"  {replacement.source} -> {replacement.target}")
# END ReadTokenizerUserDict

# Clean up
client.collections.delete("Article")
client.close()
