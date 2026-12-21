import json

with open('src/data/dynamic-cues.json', 'r') as f:
    cues = json.load(f)

beat_timings = cues['beatTimings']

# Characters definitions
characters = [
    {
        "id": "kaelen",
        "name": "Kaelen",
        "presetId": "Hero_GoldEye_Prodigy",
        "outfit": "Dark_Suit_Jacket",
        "hair": "Black_Messy_Anime",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 1.0,
        "wearingShades": False,
        "bevelStyle": "crisp",
        "heroUniform": "shadow_trench",
        "eyeColorPower": "#facc15",
        "heroAccessory": {
            "scarf": True,
            "cuffColor": "#facc15",
            "emblem": "eye"
        },
        "details": {
            "watch": True
        }
    },
    {
        "id": "kane",
        "name": "Guildmaster Kane",
        "presetId": "Mayor_Tuxedo",
        "outfit": "Mayor_Tuxedo",
        "hair": "Business_Comb",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 1.05,
        "wearingShades": False,
        "bevelStyle": "rounded",
        "accentColor": "#dc2626",
        "outfitTrim": {
            "collar": True,
            "belt": True
        }
    },
    {
        "id": "rhea",
        "name": "Rhea",
        "presetId": "Hero_BlueEye_Academy",
        "outfit": "School_Blazer_Girl",
        "hair": "Cute_Girl",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 0.98,
        "wearingShades": False,
        "bevelStyle": "rounded",
        "eyeColorPower": "#38bdf8",
        "accentColor": "#0284c7",
        "heroAccessory": {
            "scarf": True
        }
    },
    {
        "id": "guard",
        "name": "Captain Vane",
        "presetId": "Police_Dark",
        "outfit": "Police_Dark",
        "hair": "Bacon_Brown",
        "hatPath": "assets/accessories/hats/Security_Cap_30.glb",
        "skinColor": "#C68659",
        "archetype": "human",
        "heightScale": 1.04,
        "bevelStyle": "rounded",
        "accentColor": "#1e3a8a"
    }
]

# Global Scene Props
scene_props = [
    {
        "type": "molten_anvil_core",
        "position": [0, 0, -11.0],
        "scale": 1.25,
        "color": "#ff4500",
        "label": "#facc15"
    },
    {
        "type": "containment_pod",
        "position": [-7.5, 0, -5.0],
        "scale": 1.2,
        "color": "#38bdf8"
    },
    {
        "type": "containment_pod",
        "position": [7.5, 0, -5.0],
        "scale": 1.2,
        "color": "#38bdf8"
    },
    {
        "type": "holo_terminal",
        "position": [-5.2, 0, -3.2],
        "scale": 1.0,
        "color": "#38bdf8"
    },
    {
        "type": "crown",
        "position": [0, 1.2, -2.0],
        "scale": 1.1,
        "color": "#facc15"
    }
]

# Camera Presets (strictly inside SchoolBasement bounds [-9.5..9.5, 0.8..7.0, -10.5..10.5])
CAM_KAELEN_MED = {
    "start": {"pos": [-0.5, 2.5, 2.8], "lookAt": [0, 1.6, -2.5], "fov": 46},
    "end": {"pos": [-0.2, 2.5, 2.4], "lookAt": [0, 1.6, -2.5], "fov": 45}
}
CAM_KAELEN_FULL = {
    "start": {"pos": [-0.6, 2.8, 4.2], "lookAt": [0, 1.6, -2.5], "fov": 48},
    "end": {"pos": [-0.3, 2.7, 3.8], "lookAt": [0, 1.6, -2.5], "fov": 48}
}
CAM_KANE_MED = {
    "start": {"pos": [2.2, 2.6, 0.8], "lookAt": [3.6, 1.6, -4.5], "fov": 46},
    "end": {"pos": [2.5, 2.5, 0.4], "lookAt": [3.6, 1.6, -4.5], "fov": 45}
}
CAM_RHEA_MED = {
    "start": {"pos": [-2.2, 2.5, 1.0], "lookAt": [-3.6, 1.5, -4.0], "fov": 46},
    "end": {"pos": [-2.0, 2.5, 0.6], "lookAt": [-3.6, 1.5, -4.0], "fov": 45}
}
CAM_GUARD_MED = {
    "start": {"pos": [2.2, 2.6, 2.6], "lookAt": [3.6, 1.7, -1.8], "fov": 46},
    "end": {"pos": [2.4, 2.5, 2.2], "lookAt": [3.6, 1.7, -1.8], "fov": 46}
}
CAM_ARENA_WIDE = {
    "start": {"pos": [0, 3.6, 6.2], "lookAt": [0, 2.2, -6.0], "fov": 52},
    "end": {"pos": [0.3, 3.5, 5.8], "lookAt": [0, 2.2, -6.0], "fov": 52}
}
CAM_TITAN_REVEAL = {
    "start": {"pos": [-0.8, 1.6, 0.8], "lookAt": [0, 5.2, -8.5], "fov": 55},
    "end": {"pos": [-0.5, 1.8, 0.5], "lookAt": [0, 5.2, -8.5], "fov": 54}
}
CAM_BALCONY_VIP = {
    "start": {"pos": [1.2, 2.6, 2.5], "lookAt": [3.2, 1.6, -2.0], "fov": 48},
    "end": {"pos": [1.5, 2.5, 2.0], "lookAt": [3.2, 1.6, -2.0], "fov": 48}
}

beats_storyboard = []

for idx, b in enumerate(beat_timings):
    b_id = b["id"]
    speaker = b["speaker"]
    text = b["text"]
    
    # Default actor positions (minimum 3.2m distance to prevent any clipping)
    actors = {
        "kaelen": {
            "pos": [0, 0.04, -2.5],
            "rotY": 0.12,
            "pose": "crossedArms",
            "face": "calmSmile"
        },
        "kane": {
            "pos": [3.6, 0.04, -4.5],
            "rotY": -0.62,
            "pose": "talk",
            "face": "angry"
        },
        "rhea": {
            "pos": [-3.6, 0.04, -4.0],
            "rotY": 0.58,
            "pose": "idle",
            "face": "neutral"
        }
    }
    
    # Active speaker camera framing
    if speaker == "kaelen":
        cam = CAM_KAELEN_MED
        actors["kaelen"]["pose"] = "talk" if idx % 2 == 0 else "crossedArms"
        actors["kaelen"]["face"] = "smug" if idx > 15 else "calmSmile"
    elif speaker == "kane":
        cam = CAM_KANE_MED
        actors["kane"]["pose"] = "point" if idx < 20 else "scared"
        actors["kane"]["face"] = "angry" if idx < 18 else "shocked"
    elif speaker == "rhea":
        cam = CAM_RHEA_MED
        actors["rhea"]["pose"] = "talk"
        actors["rhea"]["face"] = "shocked" if idx < 20 else "happy"
    elif speaker == "guard":
        cam = CAM_GUARD_MED
        actors["guard"] = {
            "pos": [3.6, 0.04, -1.8],
            "rotY": -0.15,
            "pose": "point",
            "face": "angry"
        }
    else:
        cam = CAM_ARENA_WIDE

    # Override for dramatic environmental moments
    if b_id in ["beat_1"]:
        cam = CAM_ARENA_WIDE
        actors["kaelen"]["pose"] = "crossedArms"
        actors["kaelen"]["face"] = "calmSmile"
    elif b_id in ["beat_6"]:
        cam = CAM_ARENA_WIDE
    elif b_id in ["beat_7", "beat_12", "beat_20"]:
        cam = CAM_TITAN_REVEAL
    elif b_id in ["beat_26", "beat_29", "beat_30", "beat_31"]:
        cam = CAM_BALCONY_VIP
        actors["guard"] = {
            "pos": [3.6, 0.04, -1.8],
            "rotY": -0.15,
            "pose": "point",
            "face": "angry"
        }
        actors["kane"]["pose"] = "sad" if b_id in ["beat_30", "beat_31"] else "shocked"
        actors["kane"]["face"] = "crying" if b_id in ["beat_30", "beat_31"] else "shocked"
    elif b_id in ["beat_34", "beat_36"]:
        cam = CAM_KAELEN_MED
        actors["kaelen"]["pose"] = "yeah"
        actors["kaelen"]["face"] = "smug"
        actors["rhea"]["pose"] = "wave"
        actors["rhea"]["face"] = "bigSmile"

    # Monsters
    monsters = []
    if idx in range(6, 18) or idx in [19, 20, 31, 32]:
        titan_core = "#facc15" if idx >= 16 else "#ff4500"
        monsters.append({
            "type": "calamity_titan",
            "position": [0, 0, -8.5],
            "scale": 1.4,
            "coreColor": titan_core,
            "armorColor": "#1c1917",
            "crown": True
        })

    # VFX
    vfx = []
    # Ambient floating embers in molten colosseum
    if idx in range(5, 26):
        vfx.append({
            "type": "floating_embers",
            "position": [0, 2.5, -5.0],
            "count": 45,
            "color": "#f97316"
        })
    # Magic sigil and lightning
    if b_id in ["beat_15", "beat_16", "beat_17"]:
        vfx.append({
            "type": "magic_sigil",
            "position": [0, 0.1, -8.5],
            "radius": 4.5,
            "color": "#38bdf8"
        })
    if b_id in ["beat_16", "beat_17"]:
        vfx.append({
            "type": "lightning",
            "start": [0, 4.0, -11.0],
            "end": [0, 3.2, -8.5],
            "color": "#38bdf8"
        })

    # Lava cracks prop active in colosseum beats
    beat_props = []
    if idx in range(5, 26):
        beat_props.append({
            "type": "lava_cracks",
            "position": [0, 0.04, -5.5],
            "scale": 2.2,
            "color": "#ff4500"
        })
    if idx >= 33:
        beat_props.append({
            "type": "crown",
            "position": [0, 2.3, -2.5],
            "scale": 0.85,
            "color": "#facc15"
        })

    location = "VIPLounge_Sunset" if idx in range(25, 31) else "SchoolBasement_Night"

    beat_spec = {
        "id": b_id,
        "location": location,
        "mood": "sunset" if "Sunset" in location else "night",
        "camera": cam,
        "sceneProps": beat_props,
        "monsters": monsters,
        "vfx": vfx,
        "actors": actors
    }
    beats_storyboard.append(beat_spec)

storyboard = {
    "title": "Guildmaster Kane Trapped Me Inside The Molten Colosseum",
    "description": "Guildmaster Kane locked me inside the Molten Colosseum with a Calamity Titan. He forgot I built the core. #roblox #robloxstory #epic",
    "genre": "action_heist",
    "captionStyle": "classic_pop",
    "timeOfDay": "sunset",
    "voiceStyle": "am_adam_helium",
    "storyTone": "dramatic_twist",
    "cameraStyle": "dynamic",
    "bgSeedBase": 40592,
    "sceneProps": scene_props,
    "characters": characters,
    "beats": beats_storyboard
}

with open('src/data/dynamic-storyboard.json', 'w') as f:
    json.dump(storyboard, f, indent=2)

print("Generated src/data/dynamic-storyboard.json with 36 beats!")
