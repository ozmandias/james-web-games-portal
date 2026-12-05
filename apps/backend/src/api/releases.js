import express, { request } from "express";
import { releases } from "../db/schema.js";
import { makeAPIData } from "../../helpers/api_helpers.js";
import { create_and_select, delete_and_select, select, select_all_pagination, select_all_by_column, update_and_select, exist_by_column, exist_by_multiple_columns } from "../../helpers/db_helpers.js";

let release_router;
const router = express.Router();

router.get("/", async (request, response) => {
    const limit = await request.params.size || 10;
    const offset = await request.params.page || 0;
    const releaseList = await get_all_releases_pagination(limit, offset);
    response.send(makeAPIData(releaseList));
});

router.get("/:id", async (request, response) => {
    const releaseId = await request.params.id;
    const releaseDetails = await get_release(releaseId);
    response.send(makeAPIData(releaseDetails));
});

router.post("/", async (request, response) => {
    const releaseData = await request.body;
    const releaseDetails = await create_release(releaseData);
    response.send(makeAPIData(releaseDetails));
});

router.put("/:id", async (request, response) => {
    const releaseId = await request.params.id;
    const releaseData = await request.body;
    const releaseDetails = await update_release(releaseId, releaseData);
    response.send(makeAPIData(releaseDetails));
});

router.delete("/:id", async (request, response) => {
    const releaseId = await request.params.id;
    const releaseDetails = await delete_release(releaseId);
    response.send(makeAPIData(releaseDetails));
});

export default release_router = router;

/* --------------------------------------------------------------------------------------- */

export async function get_all_releases_pagination(limit, offset) {
    return await select_all_pagination(releases, null, null, null, "desc", limit, offset);
}

export async function get_all_releases_by_game(gameId) {
    return await select_all_by_column(releases, "gameId", gameId);
}

export async function get_release(id) {
    return await select(releases, id);
}

export async function create_release(releaseData) {
    return await create_and_select(releases, releaseData);
}

export async function update_release(id, releaseData) {
    return await update_and_select(releases, id, releaseData);
}

export async function delete_release(id) {    
    return await delete_and_select(releases, id);
}

export async function exist_by_gameId(gameId) {
    return await exist_by_column(releases, "gameId", "equal", gameId);
}

export async function exist_by_gameId_version(gameId, version) {
    return await exist_by_multiple_columns(
        releases,
        ["gameId", "version"],
        ["equal", "equal"],
        [gameId, version]
    );
}

/* --------------------------------------------------------------------------------------- */

export async function get_all_releases_with_distributions_data(limit, offset) {
    
}

export async function get_release_with_distributions_data(id) {

}

export async function create_release_with_distributions_data(releaseData) {

}

export async function update_release_with_distributions_data(id, releaseData) {

}

export async function delete_release_with_distributions_data(id) {
    
}

/* --------------------------------------------------------------------------------------- */

// for creating/updating release
export class ReleaseData {
    constructor({id, gameId, version, name, distributions} = {}) {
        this.id = id;
        this.gameId = gameId;
        this.version = version;
        this.name = name;
        this.distributions = distributions;
    }

    static of(releaseDetails) {
        return new ReleaseData(releaseDetails);
    }

    static with_game(releaseDetails, gameId) {
        return new ReleaseData({...releaseDetails, gameId});
    }

    to_release() {
        const {distributions, ...release} = this;
        return release;
    }
}