class API {
    constructor(status_code, description) {
        this.status_code = status_code;
        this.description = description;
        this.timestamp = new Date().toISOString();
    }
}

class APIData extends API {
    constructor(status_code, description, data) {
        super(status_code, description);
        this.data = data ? data : Array.isArray(data) && data.length == 0 ? [] : {};
    }
}

export function makeAPIData(data) {
    let status_code = data != null ? 200 : 400;
    let description = "";

    let newAPIData = new APIData(
        status_code,
        description,
        data
    );
    
    return newAPIData;
}