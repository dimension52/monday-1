import monday_sdk_js from "monday-sdk-js";
import { getAllUsersQuery, getBoardDetailsQuery, getBoardItemsQuery, getBoardItemsWithColumnValuesQuery, getBoardItemsWithSpecificColumnValuesQuery, getCurrentUserQuery, getItemDetailsQuery, getPaginatedBoardItemsQuery, getPaginatedBoardItemsWithColumnValuesQuery, getPaginatedBoardItemsWithSpecificColumnValuesQuery } from "./graphql/queries.graphql.js";
import { addFileToColumnMutation, addFileToUpdateMutation, aiActionsMutation, changeColumnValueMutation, changeSimpleColumnValueMutation, createItemMutation, createNotificationMutation, createSubitemMutation, createUpdateMutation, deleteItemMutation } from "./graphql/mutations.graphql.js";
import { SeamlessApiClient } from "@mondaydotcomorg/api";
const monday = monday_sdk_js();
const apiClient = new SeamlessApiClient();
const devApiClient = new SeamlessApiClient('dev');
const openItemCard = (options)=>{
    monday.execute('openItemCard', options);
};
const openCreateItemDialog = (options)=>{
    monday.execute('openCreateItemDialog', options);
};
const notice = (options)=>{
    monday.execute('notice', options);
};
const openLinkInTab = (options)=>{
    monday.execute('openLinkInTab', options);
};
class GraphQLRequestError extends Error {
    errors;
    query;
    variables;
    constructor(errors, query, variables){
        super('GraphQL responded with errors');
        this.name = 'GraphQLRequestError';
        this.errors = errors;
        this.query = query;
        this.variables = variables;
    }
}

class AiActionError extends Error {
    code;
    constructor(code, message = 'AI action failed'){
        super(message);
        this.name = 'AiActionError';
        this.code = code;
    }
}
const safeStringify = (value)=>{
    try {
        return JSON.stringify(value);
    } catch  {
        return '[unserializable]';
    }
};
function sendRequest(client = apiClient) {
    return async function(query, variables) {
        try {
            const response = await client.request(query, variables);
            if (response?.data?.errors?.length) {
                console.error(`GQL ERROR:\n        query: ${query}\n${variables ? `        variables: ${safeStringify(variables)}\n` : ''}        errors: ${safeStringify(response.data.errors)}\n`);
                throw new GraphQLRequestError(response.data.errors, query, variables);
            }
            return response.data.data;
        } catch (error) {
            console.error(`GQL TRANSPORT ERROR:\n        query: ${query}\n${variables ? `        variables: ${safeStringify(variables)}\n` : ''}        message: ${error?.message || ''}\n        status: ${safeStringify(error?.status)}\n        response: ${safeStringify(error?.response)}\n        stack: ${error?.stack || ''}`);
            throw error;
        }
    };
}
const executeGraphQL = async (query, variables)=>{
    const options = variables ? variables : void 0;
    return sendRequest()(query, options);
};
const getCurrentUser = async ()=>sendRequest()(getCurrentUserQuery);
const getAllUsers = async (options = {})=>{
    const variables = Object.keys(options).length > 0 ? options : void 0;
    return sendRequest()(getAllUsersQuery, variables ? {
        variables
    } : void 0);
};
const getBoardItems = async (boardId)=>{
    const variables = {
        boardId
    };
    return sendRequest()(getBoardItemsQuery, variables);
};
const getPaginatedBoardItems = async (boardId, options = {})=>{
    const { limit = 25, cursor, queryParams } = options;
    const variables = {
        boardId,
        limit: limit > 500 ? 500 : limit,
        cursor,
        query_params: queryParams
    };
    return sendRequest()(getPaginatedBoardItemsQuery, variables);
};
const getBoardItemsWithColumnValues = async (boardId, columnIds)=>{
    const query = columnIds && columnIds.length > 0 ? getBoardItemsWithSpecificColumnValuesQuery : getBoardItemsWithColumnValuesQuery;
    const variables = columnIds && columnIds.length > 0 ? {
        boardId,
        columnIds
    } : {
        boardId
    };
    return sendRequest()(query, variables);
};
const getPaginatedBoardItemsWithColumnValues = async (boardId, options = {})=>{
    const { limit = 25, cursor, columnIds, queryParams } = options;
    const query = columnIds && columnIds.length > 0 ? getPaginatedBoardItemsWithSpecificColumnValuesQuery : getPaginatedBoardItemsWithColumnValuesQuery;
    const variables = columnIds && columnIds.length > 0 ? {
        boardId,
        limit: limit > 500 ? 500 : limit,
        cursor,
        query_params: queryParams,
        columnIds
    } : {
        boardId,
        limit: limit > 500 ? 500 : limit,
        cursor,
        query_params: queryParams
    };
    return sendRequest()(query, variables);
};
const getBoardDetails = async (boardId)=>{
    const variables = {
        boardId
    };
    return sendRequest()(getBoardDetailsQuery, variables);
};
const getItemDetails = async (itemId)=>{
    const variables = {
        itemId
    };
    return sendRequest()(getItemDetailsQuery, variables);
};
const changeColumnValue = async (itemId, boardId, columnId, value)=>{
    const variables = {
        itemId,
        boardId,
        columnId,
        value: JSON.stringify(value)
    };
    return sendRequest()(changeColumnValueMutation, variables);
};
const changeSimpleColumnValue = async (itemId, boardId, columnId, value)=>{
    const variables = {
        itemId,
        boardId,
        columnId,
        value
    };
    return sendRequest()(changeSimpleColumnValueMutation, variables);
};
const createItem = async (boardId, itemName, columnValues = {})=>{
    const variables = {
        boardId,
        itemName,
        columnValues: JSON.stringify(columnValues)
    };
    return sendRequest()(createItemMutation, variables);
};
const createSubitem = async (parentItemId, itemName, columnValues = {})=>{
    const variables = {
        parentItemId,
        itemName,
        columnValues: JSON.stringify(columnValues)
    };
    return sendRequest()(createSubitemMutation, variables);
};
const createUpdate = async (itemId, body)=>{
    const variables = {
        itemId,
        body
    };
    return sendRequest()(createUpdateMutation, variables);
};
const deleteItem = async (itemId)=>{
    const variables = {
        itemId
    };
    return sendRequest()(deleteItemMutation, variables);
};
const addFileToUpdate = async (updateId, file)=>{
    const variables = {
        updateId,
        file
    };
    return sendRequest()(addFileToUpdateMutation, variables);
};
const addFileToColumn = async (itemId, columnId, file)=>{
    const variables = {
        itemId,
        columnId,
        file
    };
    return sendRequest()(addFileToColumnMutation, variables);
};
const createNotification = async (userId, targetId, text, targetType)=>{
    const variables = {
        userId,
        targetId,
        text,
        targetType
    };
    return sendRequest()(createNotificationMutation, variables);
};

const callAI = async (prompt, schema, systemPrompt, webSearchOptions) => {
    const variables = {
        prompt,
        schema,
        systemPrompt,
        appId: 10026139
    };

    // Add web search configuration if provided
    if (webSearchOptions?.useWebSearch) {
        variables.useWebSearch = {
            allowed: true,
            options: {}
        };

        // Map webSearchOptions to the expected GraphQL format
        if (webSearchOptions.maxResults) {
            variables.useWebSearch.options.topK = webSearchOptions.maxResults;
        }
        if (webSearchOptions.recencyDays) {
            variables.useWebSearch.options.recencyDays = webSearchOptions.recencyDays;
        }
    }

    return sendRequest(devApiClient)(aiActionsMutation, variables)
        .then(response => {
            const aiResponse = response.vibe.ai_actions;
            // If no schema was provided, the AI Gateway returns { data: { response: "text" } }
            // Extract the response text for backwards compatibility
            if (!schema && aiResponse.data && typeof aiResponse.data.response === 'string') {
                return {
                    ...aiResponse,
                    data: aiResponse.data.response
                };
            }
            return aiResponse;
        })
        .catch((error) => {
            // Normalize ai_actions errors to AiActionError with a flat code
            const code = (error?.errors?.[0]?.extensions?.code)
            || (error?.response?.errors?.[0]?.extensions?.code)
            || 'AI_SERVICE_ERROR';
            throw new AiActionError(code);
        });
};
const src_columnValues = {
    status: (label)=>({
            label
        }),
    people: (personIds)=>({
            personsAndTeams: personIds.map((id)=>({
                    id,
                    kind: 'person'
                }))
        }),
    teams: (teamIds)=>({
            personsAndTeams: teamIds.map((id)=>({
                    id,
                    kind: 'team'
                }))
        }),
    date: (date, time)=>({
            date,
            time
        }),
    dropdown: (ids)=>({
            ids
        }),
    dropdownByLabels: (labels)=>({
            labels
        }),
    boardRelation: (itemIds)=>({
            item_ids: itemIds
        }),
    checkbox: (checked)=>({
            checked
        }),
    rating: (rating)=>({
            rating
        }),
    numberWithUnit: (number, unit)=>({
            number,
            unit
        }),
    country: (countryCode, countryName)=>({
            countryCode,
            countryName
        }),
    dependency: (itemIds)=>({
            item_ids: itemIds
        }),
    link: (url, text)=>({
            url,
            text
        }),
    location: (lat, lng, address)=>({
            lat,
            lng,
            address
        }),
    name: (name)=>name,
    timeline: (from, to)=>({
            from,
            to
        }),
    tags: (tagIds)=>({
            tag_ids: tagIds
        })
};
const apiUtils = {
    getColumnValue: (item, columnId)=>item?.column_values?.find((col)=>col.id === columnId)
};
const src = {
    notice,
    openLinkInTab,
    executeGraphQL,
    getCurrentUser,
    getAllUsers,
    getBoardItems,
    getPaginatedBoardItems,
    getBoardItemsWithColumnValues,
    getPaginatedBoardItemsWithColumnValues,
    getBoardDetails,
    getItemDetails,
    changeColumnValue,
    changeSimpleColumnValue,
    createItem,
    createSubitem,
    createUpdate,
    deleteItem,
    addFileToUpdate,
    addFileToColumn,
    createNotification,
    callAI,
    columnValues: src_columnValues,
    apiUtils
};
export { addFileToColumn, addFileToUpdate, apiUtils, callAI, changeColumnValue, changeSimpleColumnValue, src_columnValues as columnValues, createItem, createNotification, createSubitem, createUpdate, src as default, deleteItem, executeGraphQL, getAllUsers, getBoardDetails, getBoardItems, getBoardItemsWithColumnValues, getCurrentUser, getItemDetails, getPaginatedBoardItems, getPaginatedBoardItemsWithColumnValues, notice, openCreateItemDialog, openItemCard, openLinkInTab };