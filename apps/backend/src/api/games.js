import express, { request } from "express";
import { games, releases, distributions, data} from "../db/schema.js";
import { makeAPIData } from "../../helpers/api_helpers.js";
import { create_and_select, delete_and_select, select, select_all_pagination, update_and_select } from "../../helpers/db_helpers.js";
import db from "../db/database.js";
import { create_release, ReleaseData, get_all_releases_by_game, update_release } from "./releases.js";
import { create_distribution, DistributionData, get_all_distributions_by_release, update_distribution } from "./distributions.js";
import { create_data, Data, get_all_data_by_distribution, update_data } from "./data.js";

//  Default to creating one api resource url that handles multiple resources rather than multiple api resource url

let game_router;
const router = express.Router();

router.get("/", async (request, response) => {
    const limit = await request.params.size || 10;
    const offset = await request.params.page || 0;
    const gameList = await get_all_games_with_releases_distributions_data(limit, offset) /*get_all_games_pagination(limit, offset)*/;
    response.send(makeAPIData(gameList));
});

router.get("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameDetails = await get_game_with_releases_distributions_data(gameId) /*get_game(gameId)*/;
    response.send(makeAPIData(gameDetails));
});

router.post("/", async (request, response) => {
    const gameData = await request.body;
    const gameDetails =  await create_game_with_releases_distributions_data(gameData) /*create(gameData)*/;
    response.send(makeAPIData(gameDetails));
});

router.put("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameData = await request.body;
    const gameDetails = await update_game_with_releases_distributions_data(gameId, gameData) /*update_game(gameId, gameData)*/;
    response.send(makeAPIData(gameDetails));
});

router.delete("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameDetails = await delete_game_with_releases_distributions_data(gameId) /*delete_game(gameId)*/;
    response.send(makeAPIData(gameDetails));
});

// module.exports = router;
export default game_router = router;

/* --------------------------------------------------------------------------------------- */

export async function get_all_games_pagination(limit, offset) {
    return await select_all_pagination(games, "active", "equal", true, "desc", limit, offset);
}

export async function get_game(id) {
    return await select(games, id);
}

export async function create_game(gameData) {
    return await create_and_select(games, gameData);
}

export async function update_game(id, gameData) {
    return await update_and_select(games, id, gameData);
}

export async function delete_game(id) {
    return await delete_and_select(games, id);
}

/* --------------------------------------------------------------------------------------- */

export async function get_all_games_with_releases_distributions_data(limit, offset) {
    let games = await db.query.games.findMany({
        with: {
            releases: {
                with: {
                    distributions: {
                        with: {
                            data: true
                        }
                    }
                }
            }
        }
    });
    return games;
}

export async function get_game_with_releases_distributions_data(id) {
    let game = await db.query.games.findFirst({
        where: {
            id: id
        },
        with: {
            releases: {
                with: {
                    distributions: {
                        with: {
                            data: true
                        }
                    }
                }
            }
        }
    });
    return game;
}

export async function create_game_with_releases_distributions_data(gameData) {
    // must assign parent id to children
    // check and create game
    let gameDetails = await create_game(GameData.of(gameData).data());

    // check and create/update release
    gameData.releases && gameData.releases.forEach(async (releaseData) => {
        let releaseDetails =
            releaseData.id ?
                await update_release(releaseData.id, ReleaseData.with_game(releaseData, gameDetails.id).data())
            :
                await create_release(ReleaseData.with_game(releaseData, gameDetails.id).data());
        
        // check and create/update distribution
        releaseData.distributions && releaseData.distributions.forEach(async (distributionData) => {
            let distributionDetails =
                distributionData.id ?
                    await update_distribution(distributionData.id, DistributionData.with_release(distributionData, releaseDetails.id).data())
                :
                    await create_distribution(DistributionData.with_release(distributionData, releaseDetails.id).data());

            // check and create/update data
            distributionData.data && distributionData.data.forEach(async (data) => {
                let dataDetails =
                    data.id ?
                        await update_data(data.id, Data.with_distribution(data, distributionDetails.id).data())
                    :
                        await create_data(Data.with_distribution(data, distributionDetails.id).data());
            });
        });
    });

    return get_game_with_releases_distributions_data(gameDetails.id);
}

export async function update_game_with_releases_distributions_data(id, gameData) {
    // must assign parent id to children
    // check and update game
    let gameDetails = await update_game(id, GameData.of(gameData).data());

    // check and create/update release
    gameData.releases && gameData.releases.forEach(async (releaseData) => {
        let releaseDetails =
            releaseData.id ?
                await update_release(releaseData.id, ReleaseData.with_game(releaseData, gameDetails.id).data())
            :
                await create_release(ReleaseData.with_game(releaseData, gameDetails.id).data());
        
        // check and create/update distribution
        releaseData.distributions && releaseData.distributions.forEach(async (distributionData) => {
            let distributionDetails =
                distributionData.id ?
                    await update_distribution(distributionData.id, DistributionData.with_release(distributionData, releaseDetails.id).data())
                :
                    await create_distribution(DistributionData.with_release(distributionData, releaseDetails.id).data());
            
            // check and create/update data
            distributionData.data && distributionData.data.forEach(async (data) => {
                let dataDetails =
                    data.id ?
                        await update_data(data.id, Data.with_distribution(data, distributionDetails.id).data())
                    :
                        await create_data(Data.with_distribution(data, distributionDetails.id).data());
            });
        });
    });

    return get_game_with_releases_distributions_data(gameDetails.id);
}

export async function delete_game_with_releases_distributions_data(id) {
    let game = await get_game_with_releases_distributions_data(id);
    await delete_game(id);
    return game;
}

/* --------------------------------------------------------------------------------------- */

// for creating/updating game
export class GameData {
    constructor(id, name, description, controls,  active, create_datetime, update_datetime, releases) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.controls = controls;
        this.active = active;
        this.create_datetime = create_datetime;
        this.update_datetime = update_datetime;
        this.releases = releases;
    }

    static of(gameDetails) {
        return new GameData(
            gameDetails.id,
            gameDetails.name,
            gameDetails.description,
            gameDetails.controls,
            gameDetails.active,
            gameDetails.create_datetime,
            gameDetails.update_datetime,
            gameDetails.releases
        );
    }

    static with_releases(gameDetails, releases) {
        return new GameData(
            gameDetails.id,
            gameDetails.name,
            gameDetails.description,
            gameDetails.controls,
            gameDetails.active,
            gameDetails.create_datetime,
            gameDetails.update_datetime,
            releases
        );
    }

    static data() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            controls: this.controls,
            active: this.active,
            create_datetime: this.create_datetime,
            update_datetime: this.update_datetime
        };
    }
}