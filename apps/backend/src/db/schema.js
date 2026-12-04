import { defineRelations } from 'drizzle-orm';
import { boolean, datetime, int, mysqlTable, varchar, json, float, blob, mysqlEnum } from 'drizzle-orm/mysql-core';

// Default to creating new tables rather than using enums.

// Use _ case

/* --------------------------------------------------------------------------------------- */
// User
/* --------------------------------------------------------------------------------------- */

export const users = mysqlTable("users", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 255}).notNull(),
    email: varchar({length: 255}).notNull().unique(),
    phone: varchar({length: 255}),
    age: int().notNull(),
    gender: varchar({length: 6, enum: ["m", "male", "f", "female"]}).notNull(),
    password: varchar({length: 255}).notNull(),
    address: varchar({length: 255}),
    active: boolean().notNull(),
    createDatetime: datetime("create_datetime"),
    updateDatetime: datetime("update_datetime")
});

export const admins = mysqlTable("admins", {
    id: int().primaryKey().autoincrement(),
    userId: int("user_id")
})

export const developers = mysqlTable("developers", {
    id: int().primaryKey().autoincrement(),
    userId: int("user_id")
});

export const media = mysqlTable("media", {
    id: int().primaryKey().autoincrement(),
    profileImage: varchar("profile_image", {length: 500}),
    backgroundImage: varchar("background_image", {length: 500}),
    images: json("images"),
    videos: json("videos"),
    type: mysqlEnum(["user", "developer", "admin", "provider"]),
    userId: int("user_id"),
    developerId: int("developer_id"),
    adminId: int("admin_id"),
    providerId: int("provider_id"),
});

export const uploads = mysqlTable("uploads", {
    id: int().primaryKey().autoincrement(),
    developerId: int("developer_id")
});

export const approvals = mysqlTable("approvals", {
    id: int().primaryKey().autoincrement(),
    adminId: int("admin_id")
});

/* --------------------------------------------------------------------------------------- */
// Game
/* --------------------------------------------------------------------------------------- */

export const games = mysqlTable("games", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 255}).notNull(),
    description: varchar({length: 500}),
    controls: varchar({length: 500}),
    active: boolean().notNull(),
    createDatetime: datetime("create_datetime"),
    updateDatetime: datetime("update_datetime")
});

export const assets = mysqlTable("assets", {
    int: int().primaryKey().autoincrement(),
    profileImage: varchar("profile_image", {length: 500}),
    backgroundImage: varchar("background_image", {length: 500}),
    images: json("images"),
    videos: json("videos"),
    gameId: int("game_id").references(() => games.id, {onDelete: "cascade"})
});

export const categories = mysqlTable("categories", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 50}),
    gameId: int("game_id").references(() => games.id, {onDelete: "cascade"})
});

export const tags = mysqlTable("tags", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 100}),
    gameId: int("game_id").references(() => games.id, {onDelete: "cascade"})
});

// game versions
export const releases = mysqlTable("releases", {
    id: int().primaryKey().autoincrement(),
    version: varchar({length: 30}),
    name: varchar({length: 50}),
    gameId: int("game_id").references(() => games.id, {onDelete: "cascade"})
});

// content belonging to game versions
export const distributions = mysqlTable("distributions", {
    id: int().primaryKey().autoincrement(),
    platform: mysqlEnum(["pc", "console", "web", "mobile", "java"]),
    runtime: mysqlEnum(["directx", "opengl", "flash", "webgl", "html5", "unity", "java"]),
    distributionMode: mysqlEnum("distribution_mode", ["play", "download"]),
    dataMode: mysqlEnum("data_mode", ["url", "file"]),
    releaseId: int("release_id").references(() => releases.id, {onDelete: "cascade"})
});

// data of content
export const data = mysqlTable("data", {
    id: int().primaryKey().autoincrement(),
    url: varchar({length: 500}),
    file: blob(),
    type: mysqlEnum(["hyperlink", "exe", "app", "swf", "java", "html", "zip"]),
    distributionId: int("distribution_id").references(() => distributions.id, {onDelete: "cascade"})
});

// flash, webgl, html5 for web games from providers | sources that provided games
export const sources = mysqlTable("sources", {
    id: int().primaryKey().autoincrement(),
    developer: varchar({length: 255}),
    platform: mysqlEnum(["pc", "console", "web", "mobile", "java"]),
    runtime: mysqlEnum(["directx", "opengl", "flash", "webgl", "html5", "unity", "java"]),
    distributionMode: mysqlEnum("distribution_mode", ["play", "download"]),
    dataMode: mysqlEnum("data_mode", ["url", "file"]),
    permission: mysqlEnum(["approved", "pending", "denied"]),
    gameId: int("game_id").references(() => games.id, {onDelete: "cascade"}),
    providerId: int("provider_id")
});

// game providers
export const providers = mysqlTable("providers", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 255}).notNull(),
    homePage: varchar("home_page", {length: 500})
});

// Not used yet // pc, console, web - mostly web
export const platforms = mysqlTable("platforms", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 50}),
    description: varchar({length: 500})
});

// Not used yet // directx, opengl, flash, webgl, html5, unity, java
export const runtimes = mysqlTable("runtimes", {
    id: int().primaryKey().autoincrement(),
    name: varchar({length: 50}),
    description: varchar({length: 500})
});

/* --------------------------------------------------------------------------------------- */
// Relations
/* --------------------------------------------------------------------------------------- */

export const game_and_assets = defineRelations({games, assets}, (relation) => ({
    games: {
        assets: relation.many.assets()
    },
    assets: {
        game: relation.one.games({
            from: relation.assets.gameId,
            to: relation.games.id
        })
    }
}));

export const game_and_categories = defineRelations({games, categories}, (relation) => ({
    games: {
        categories: relation.many.categories()
    },
    categories: {
        game: relation.one.games({
            from: relation.categories.gameId,
            to: relation.games.id
        })
    }
}));

export const game_and_tags = defineRelations({games, tags}, (relation) => ({
    games: {
        tags: relation.many.tags()
    },
    tags: {
        game: relation.one.games({
            from: relation.tags.gameId,
            to: relation.games.id
        })
    }
}));

export const game_and_releases = defineRelations(({games, releases}, (relation) => ({
    games: {
        releases: relation.many.releases()
    },
    releases: {
        game: relation.one.games({
            from: relation.releases.gameId,
            to: relation.games.id
        })
    }
})));

export const release_and_distributions = defineRelations({releases, distributions}, (relation) => ({
    releases: {
        distributions: relation.many.distributions()
    },
    distributions: {
        release: relation.one.releases({
            from: relation.distributions.releaseId,
            to: relation.releases.id
        })
    }
}));

export const distribution_and_data = defineRelations({distributions, data}, (relation) => ({
    distributions: {
        data: relation.many.data()
    },
    data: {
        distribution: relation.one.distributions({
            from: relation.data.distributionId,
            to: relation.distributions.id
        })
    }
}));

export const game_and_sources = defineRelations({games, sources}, (relation) => ({
    games: {
        sources: relation.many.sources()
    },
    sources: {
        game: relation.one.games({
            from: relation.sources.gameId,
            to: relation.games.id
        })
    }
}));

export const provider_and_sources = defineRelations({providers, sources}, (relation) => ({
    providers: {
        providers: relation.many.sources()
    },
    sources: {
        release: relation.one.providers({
            from: relation.sources.providerId,
            to: relation.providers.id
        })
    }
}));