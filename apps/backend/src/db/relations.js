import { defineRelations } from "drizzle-orm";
import * as schema from "./schema.js";

export const relations = defineRelations(schema, (relations) => ({
    games: {
        releases: relations.many.releases({
            from: relations.games.id,
            to: relations.releases.gameId
        }),
        sources: relations.many.sources({
            from: relations.games.id,
            to: relations.sources.gameId
        }),
        assets: relations.many.assets({
            from: relations.games.id,
            to: relations.assets.gameId
        }),
        categories: relations.many.categories({
            from: relations.games.id,
            to: relations.categories.gameId
        }),
        tags: relations.many.tags({
            from: relations.games.id,
            to: relations.tags.gameId
        })
    },

    releases: {
        distributions: relations.many.distributions({
            from: relations.releases.id,
            to: relations.distributions.releaseId
        })
    },

    distributions: {
        data: relations.many.data({
            from: relations.distributions.id,
            to: relations.data.distributionId
        })
    },

    providers: {
        sources: relations.many.sources({
            from: relations.providers.id,
            to: relations.sources.providerId
        })
    }
}));