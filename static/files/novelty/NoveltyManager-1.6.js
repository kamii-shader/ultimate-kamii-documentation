import { ContainerSlot, ItemStack, Player, system, world } from "@minecraft/server";

/**
 * @typedef {Object} AccessorySlot
 * @property {number} index - Zero-based index of the slot in the player's novelty database.
 */

const GatherData = {};
const NoveltyDatabase = {};
let is_loaded = false;
let DatabaseDimension;

system.run(() =>{
    DatabaseDimension = world.getDimension("nvy:novelty_database");
})

function updateNoveltyDB(player){
    let scan_id = "nvy:novelty_database:" + player.id;
    let novelty_database = DatabaseDimension.getEntities({ type: "nvy:novelty_database", tags: [scan_id] });
    if(novelty_database.length == 0) return undefined;
    NoveltyDatabase[player.id] = {
        containers: [],
        slots: []
    };
    novelty_database.forEach(entity => {
        const container = entity.getComponent("minecraft:inventory").container;
        const iter = parseInt(entity.getTags().find(f => f.includes("nvy:database_index")).split("_")[2]);
        const index = iter * 24;
        for (let i = 0; i < container.size; i++){
            if(index + i >= GatherData.accessory_length) break;
            NoveltyDatabase[player.id].slots[index + i] = container.getSlot(i);
        }
        NoveltyDatabase[player.id].containers[iter] = container;
    });
}

/**
 * Retrieves a container slot from the player's novelty database at the given index.
 * @param {Player} player - The target player.
 * @param {number} index - The slot index.
 * @returns {ContainerSlot | undefined} - The container slot, or undefined if not found.
 */
function getPlayerSlot(player, index){
    if(GatherData.accessory_length == undefined) return;
    if(NoveltyDatabase[player.id] == undefined || NoveltyDatabase[player.id].length == 0){
        updateNoveltyDB(player);
    }
    return NoveltyDatabase[player.id].slots[index];
}

/**
 * Retrieves a container slot from the player's novelty database at the given index.
 * @param {Player} player - The target player.
 * @param {ItemStack} itemStack - The item target.
 * @returns {number} - The index of the item founded.
 */
function getPlayerHasItem(player, itemStack){
    if(GatherData.accessory_length == undefined) return -1;
    if(NoveltyDatabase[player.id] == undefined || NoveltyDatabase[player.id].length == 0){
        updateNoveltyDB(player);
    }
    let j = 0;
    for(const container of NoveltyDatabase[player.id].container){
        let i = container.find(itemStack);
        if(i != undefined){
            return i = j*24;
        }
        j++;
    }

    return -1;
}

/**
 * Manager class for the novelty (accessory) system.
 * Provides methods to register and retrieve accessory data.
 */
export class NoveltyManager {
    static #version;

    static get version(){
        return NoveltyManager.#version;
    }

    static _setVersion(v){
        NoveltyManager.#version = v;
    }

    /**
     * Registers a new accessory slot type.
     * @param {string} accessory_id - Unique ID for the accessory type.
     * @param {string[]} tag_ids - List of tags that identify this accessory.
     * @param {string} variable_name - Variable name for scripting.
     * @param {string} text - Display text.
     * @param {string} texture - Texture identifier.
     * @returns {void}
     */
    static registerAccessorySlot(accessory_id, tag_ids, variable_name, text, texture){
        system.run(() => system.sendScriptEvent("nvy:register_accessory", JSON.stringify({ accessory_id, tag_ids, variable_name, text, texture })));
    }

    /**
     * Registers an item-to-accessory-type mapping.
     * @param {string} item_id - The item ID.
     * @param {string} accessory_id - The accessory type ID.
     * @returns {void}
     */
    static registerAccessoryItem(item_id, accessory_id){
        system.run(() => system.sendScriptEvent("nvy:register_item_accessory", JSON.stringify({ item_id, accessory_id })));
    }

    /**
     * Registers a group containing multiple accessory types.
     * @param {string} accessory_id - The group ID.
     * @param {string[]} accessory_group_ids - List of accessory type IDs that belong to this group.
     * @returns {void}
     */
    static registerAccessoryGroup(accessory_id, accessory_group_ids){
        system.run(() => system.sendScriptEvent("nvy:register_group_accessory", JSON.stringify({ accessory_id, accessory_group_ids })));
    }

    /**
     * Gets all accessory type data by its ID.
     * @returns {AccessorySlot[] | undefined} - The accessory data if found, otherwise undefined.
     */
    static getAllAccessorySlot(){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        return GatherData.AccessoryTypeIds?.map(id => GatherData.AccessoryTypes[id]);
    }
    /**
     * Gets all accessory type data by its ID.
     * @returns {AccessorySlot[] | undefined} - The accessory data if found, otherwise undefined.
     */
    static getAllAccessoryGroupSlot(){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        return Object.keys(GatherData?.AccessoryGroups)?.map(id => GatherData.AccessoryGroups[id]);
    }

    /**
     * Gets accessory type data by a given tag.
     * @param {string} tag - The tag to search for.
     * @returns {AccessorySlot | undefined} - The accessory data if found, otherwise undefined.
     */
    static getAccessorySlotFromTag(tag){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        for (let id of GatherData.AccessoryTypeIds){
            const data = GatherData.AccessoryTypes[id];
            if(data?.tag_ids.includes(tag)) return data;
        }
        return undefined;
    }

    /**
     * Gets accessory type data by its ID.
     * @param {string} id - The accessory ID.
     * @returns {AccessorySlot | undefined} - The accessory data if found, otherwise undefined.
     */
    static getAccessorySlot(id){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        return GatherData.AccessoryTypes[id];
    }

    /**
     * Gets accessory type data by its ID.
     * @param {number} id - The accessory index.
     * @returns {AccessorySlot | undefined} - The accessory data if found, otherwise undefined.
     */
    static getAccessorySlotFromIndex(index){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        return GatherData.AccessoryTypes[GatherData.AccessoryTypeIds[index]];
    }

    /**
     * Gets an array of accessory type data for all members of a group.
     * @param {string} id - The group ID.
     * @returns {AccessorySlot[]} - Array of accessory data in the group.
     */
    static getAccessoryGroupSlot(id){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        return GatherData.AccessoryGroups[id].map(m => GatherData.AccessoryTypes[m]);
    }

    /**
     * Retrieves the item stack(s) from the specified accessory slot(s).
     * @param {Player} player - The target player.
     * @param {AccessorySlot | AccessorySlot[]} slot - One or more slots to retrieve.
     * @returns {ItemStack | ItemStack[] | undefined} - The item stack(s), or undefined if not ready.
     */
    static getAccessory(player, slot){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }

        if(slot?.length > 0) return slot.map(m => getPlayerSlot(player, m.index).getItem());
        return getPlayerSlot(player, slot.index).getItem();
    }

    /**
     * Retrieves the container slot(s) (not the item) from the novelty database.
     * @param {Player} player - The target player.
     * @param {AccessorySlot | AccessorySlot[]} slot - One or more slots to retrieve.
     * @returns {ContainerSlot | ContainerSlot[] | undefined} - The container slot(s), or undefined.
     */
    static getAccessoryContainerSlot(player, slot){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }

        if(slot?.length > 0) return slot.map(m => getPlayerSlot(player, m.index));
        return getPlayerSlot(player, slot.index);
    }

    /**
     * Retrieves all accessory items owned by the player.
     * @param {Player} player - The target player.
     * @returns {ItemStack[]} - Array of accessory items (non-undefined).
     */
    static getAllAccessories(player){
        if(!is_loaded){
            if(NoveltyManager.#version)    console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        if(NoveltyDatabase[player.id] == undefined) updateNoveltyDB(player);
        return NoveltyDatabase[player.id].slots.slice(0, GatherData.accessory_length).map(m => m.getItem()).filter(f => f != undefined);
    }

    /**
     * Retrieves all container slots (not items) from the player's novelty database.
     * @param {Player} player - The target player.
     * @returns {(ContainerSlot | undefined)[]} - Array of container slots (may contain undefined).
     */
    static getAllAccessoryContainerSlot(player){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        if(NoveltyDatabase[player.id] == undefined) updateNoveltyDB(player);
        return NoveltyDatabase[player.id].slots.slice(0, GatherData.accessory_length);
    }

    /**
     * Sets an item into the specified accessory slot(s).
     * @param {Player} player - The target player.
     * @param {AccessorySlot | AccessorySlot[]} slot - One or more slots to set.
     * @param {ItemStack} itemStack - The item to place.
     * @returns {void}
     */
    static setItem(player, slot, itemStack){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return;
        }
        if(slot?.length > 0) return slot.map(m => getPlayerSlot(player, m.index).setItem(itemStack));
        getPlayerSlot(player, slot.index).setItem(itemStack);
    }

    /**
     * Retrieves the item stack(s) from the specified accessory slot(s).
     * @param {Player} player - The target player.
     * @param {ItemStack | string} itemStack - The item to find.
     * @returns {boolean} - The item stack(s), or undefined if not ready.
     */
    static getAccessoryHasItem(player, itemStack){
        if(!is_loaded){
            if(NoveltyManager.#version) console.warn("[Novelty Manager] Cannot get data while initialization!");
            return false;
        }
        if(typeof itemStack === "string"){
            return NoveltyDatabase[player.id].slots.find(f => f.hasItem() && f?.typeId == itemStack) != undefined;
        }

        return getPlayerHasItem(player, itemStack) !== -1;
    }

    /**
     * Subscribes to the event triggered when a player closes the novelty (accessory) container.
     * @param {(arg: {source: Player}) => ()} callback - Callback invoked with the player who closed the container.
     * @returns {ScriptEventCommandMessageAfterEvent} -  The registered callback subscribe, use scriptevent unsubscribe method to unsubs
     */
    static subscribeClosedNovelty(callback){
        const id = system.afterEvents.scriptEventReceive.subscribe(s =>{
            if(s.id == "nvy:container_io" && s.message == "close"){
                callback({source: s.sourceEntity})
            }
        }, {namespaces: ["nvy"]});

        return id;
    }
}

// Receive global data from the addon
system.afterEvents.scriptEventReceive.subscribe(s => {
    if(s.id == "nvy:global_data"){
        const data = JSON.parse(s.message);
        Object.keys(data).forEach(key => {
            GatherData[key] = data[key];
        });
        system.runTimeout(() => is_loaded = true, 2);
    }else if(s.id == "nvy:fetch_version"){
        NoveltyManager._setVersion(s.message);
    }
}, { namespaces: ["nvy"] });