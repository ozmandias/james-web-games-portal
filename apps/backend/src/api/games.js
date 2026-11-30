import express, { request } from "express";
import { games, releases, distributions, data} from "../db/schema.js";
import { makeAPIData } from "../../helpers/api_helpers.js";
import { create_and_select, delete_and_select, select, select_all_pagination, update_and_select } from "../../helpers/db_helpers.js";
import db from "../db/database.js";
import { create_release, ReleaseData, get_all_releases_by_game, update_release } from "./releases.js";
import { create_distribution, DistributionData, get_all_distributions_by_release, update_distribution } from "./distributions.js";
import { create_data, get_all_data_by_distribution, update_data } from "./data.js";

//  Default to creating one api resource url that handles multiple resources rather than multiple api resource url

let game_router;
const router = express.Router();

router.get("/", async (request, response) => {
    const limit = await request.params.size || 10;
    const offset = await request.params.page || 0;
    const gameList = await get_all_games_with_releases_distributions_data(limit, offset) /*await get_all_games_pagination(limit, offset)*/;
    response.send(makeAPIData(gameList));
});

router.get("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameDetails = await get_game_with_releases_distributions_data(gameId);
    response.send(makeAPIData(gameDetails));
});

router.post("/", async (request, response) => {
    const gameData = await request.body;
    const gameDetails = await create_game(gameData);
    // response.send(makeAPIData(gameDetails));
});

router.put("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameData = await request.body;
    const gameDetails = await update_game(gameId, gameData);
    // response.send(makeAPIData(gameDetails));
});

router.delete("/:id", async (request, response) => {
    const gameId = await request.params.id;
    const gameDetails = await delete_game(gameId);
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
    // check and create game
    let gameDetails = await create_game(GameData.of(gameData).data());

    // check and create/update release
    let releases = await get_all_releases_by_game(gameDetails.id);
    GameData.of(gameData).releases && GameData.of(gameData).releases.forEach(async (releaseData) => {
        let releaseDetails =
            ReleaseData.of(releaseData).id ?
                await update_release(ReleaseData.of(releaseData).id, ReleaseData.of(releaseData).data())
            :
                await create_release(ReleaseData.of(releaseData).data());
        
        // check and create/update distribution
        let distributions = await get_all_distributions_by_release(releaseDetails.id);
        ReleaseData.of(releaseData).distributions && ReleaseData.of(releaseData).distributions.forEach(async (distributionData) => {
            let distributionDetails =
                DistributionData.of(distributionData).id ?
                    await update_distribution(DistributionData.of(distributionData).id, DistributionData.of(distributionData).data())
                :
                    await create_distribution(DistributionData.of(distributionData).data());

            // check and create/update data
            let data = await get_all_data_by_distribution(distributionDetails.id);
            DistributionData.of(distributionData).data && DistributionData.of(distributionData).data.forEach(async (data) => {
                let dataDetails =
                    Data.of(data).id ?
                        await update_data(Data.of(data).id, Data.of(data).data())
                    :
                        await create_data(Data.of(data).data());

                data.push(dataDetails);
            });
            
            distributions.push(DistributionData.of(distributionDetails, data));
        });

        releases.push(ReleaseData.of(releaseDetails, distributions));
    });

    return get_game_with_releases_distributions_data(game.id);
}

export async function update_game_with_releases_distributions_data(id, gameData) {
    // check and update game
    let gameDetails = await update_game(id, GameData.of(gameData).data());

    // check and create/update release
    let releases = await get_all_releases_by_game(gameDetails.id);
    GameData.of(gameData).releases && GameData.of(gameData).releases.forEach(async (releaseData) => {
        let releaseDetails =
            ReleaseData.of(releaseData).id ?
                await update_release(ReleaseData.of(releaseData).id, ReleaseData.of(releaseData).data())
            :
                await create_release(ReleaseData.of(releaseData).data());
        
        // check and create/update distribution
        let distributions = await get_all_distributions_by_release(releaseDetails.id);
        ReleaseData.of(releaseData).distributions && ReleaseData.of(releaseData).distributions.forEach(async (distributionData) => {
            let distributionDetails =
                DistributionData.of(distributionData).id ?
                    await update_distribution(DistributionData.of(distributionData).id, DistributionData.of(distributionData).data())
                :
                    await create_distribution(DistributionData.of(distributionData).data());
            
            // check and create/update data
            let data = await get_all_data_by_distribution(distributionDetails.id);
            DistributionData.of(distributionData).data && DistributionData.of(distributionData).data.forEach(async (data) => {
                let dataDetails =
                    Data.of(data).id ?
                        await update_data(Data.of(data).id, Data.of(data).data())
                    :
                        await create_data(Data.of(data).data());
                
                data.push(dataDetails);
            });

            
            distributions.push(DistributionData.of(distributionDetails, data));
        });
        
        releases.push(ReleaseData.of(releaseDetails, distributions));
    });

    return get_game_with_releases_distributions_data(game.id);
}

export async function delete_game_with_releases_distributions_data(id) {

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

    static of(gameDetails, gameResourceList=[]) {
        return new GameData(
            gameDetails.id,
            gameDetails.name,
            gameDetails.description,
            gameDetails.controls,
            gameDetails.active,
            gameDetails.create_datetime,
            gameDetails.update_datetime,
            gameResourceList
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