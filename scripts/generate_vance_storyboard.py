import json
import os

with open('src/data/dynamic-cues.json', 'r') as f:
    cues = json.load(f)

beat_timings = cues['beatTimings']
print(f"Loaded {len(beat_timings)} beat timings, duration: {cues.get('durationInSeconds')}s ({cues.get('durationInFrames')} frames)")

characters = [
    {
        "id": "leo",
        "name": "Leo",
        "presetId": "Hero_GoldEye_Prodigy",
        "outfit": "School_Navy",
        "hair": "Black_Messy_Anime",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 1.0,
        "wearingShades": False,
        "bevelStyle": "crisp",
        "heroUniform": "academy_navy",
        "eyeColorPower": "#facc15",
        "heroAccessory": {
            "scarf": True,
            "cuffColor": "#facc15",
            "emblem": "crest"
        },
        "details": {
            "watch": True
        }
    },
    {
        "id": "vance",
        "name": "Director Vance",
        "presetId": "Auction_Host_Reggie",
        "outfit": "Mayor_Tuxedo",
        "hair": "Business_Comb",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 1.05,
        "wearingShades": False,
        "bevelStyle": "rounded",
        "accentColor": "#d946ef",
        "outfitTrim": {
            "collar": True,
            "belt": True
        }
    },
    {
        "id": "maya",
        "name": "Maya",
        "presetId": "Neon_Streamer_Zed",
        "outfit": "School_Blazer_Girl",
        "hair": "Cute_Girl",
        "skinColor": "#F5DEC9",
        "archetype": "human",
        "heightScale": 0.98,
        "wearingShades": False,
        "bevelStyle": "rounded",
        "accentColor": "#22d3ee",
        "heroAccessory": {
            "scarf": True
        },
        "details": {
            "headphones": True
        }
    }
]

# Scene Props
scene_props = [
    {
        "type": "prismatic_singularity_core",
        "position": [0, 0, -10.5],
        "scale": 1.25,
        "color": "#22d3ee",
        "activeBeats": list(range(6, 36))
    },
    {
        "type": "laser_grid",
        "position": [0, 0, 1.8],
        "scale": 1.1,
        "color": "#ef4444",
        "activeBeats": list(range(11, 25))
    },
    {
        "type": "containment_pod",
        "position": [-7.8, 0, -5.5],
        "scale": 1.2,
        "color": "#38bdf8",
        "activeBeats": list(range(6, 36))
    },
    {
        "type": "containment_pod",
        "position": [7.8, 0, -5.5],
        "scale": 1.2,
        "color": "#d946ef",
        "activeBeats": list(range(6, 36))
    },
    {
        "type": "holo_terminal",
        "position": [-5.2, 0, -2.8],
        "scale": 1.0,
        "color": "#22d3ee",
        "activeBeats": list(range(6, 36))
    },
    {
        "type": "holo_terminal",
        "position": [5.2, 0, -2.8],
        "scale": 1.0,
        "color": "#d946ef",
        "activeBeats": list(range(6, 36))
    },
    {
        "type": "glowing_needle",
        "position": [0, 1.2, 0.6],
        "scale": 1.4,
        "color": "#facc15",
        "activeBeats": [24, 25, 26, 27, 28]
    },
    # Rooftop props (beats 0..5)
    {
        "type": "park_bench",
        "position": [-5.0, 0.08, -4.5],
        "scale": 1.0,
        "color": "#92400e",
        "activeBeats": [0, 1, 2, 3, 4, 5]
    },
    {
        "type": "potted_plant",
        "position": [5.0, 0.08, -4.5],
        "scale": 1.0,
        "color": "#15803d",
        "activeBeats": [0, 1, 2, 3, 4, 5]
    },
    {
        "type": "camera",
        "position": [-3.5, 0.08, -0.8],
        "scale": 1.1,
        "color": "#1e293b",
        "activeBeats": [0, 1, 2, 3, 4, 5]
    }
]

# Camera Presets for RooftopSunset (beats 0..5)
CAM_ROOFTOP_LEO = {
    "start": {"pos": [1.8, 3.2, 7.2], "lookAt": [0, 2.1, -1.2], "fov": 49},
    "end": {"pos": [-1.4, 3.1, 6.6], "lookAt": [0, 2.1, -1.2], "fov": 48}
}
CAM_ROOFTOP_VANCE = {
    "start": {"pos": [-0.6, 3.1, 5.8], "lookAt": [-3.2, 2.1, -2.0], "fov": 48},
    "end": {"pos": [-1.6, 3.0, 5.2], "lookAt": [-3.2, 2.1, -2.0], "fov": 47}
}
CAM_ROOFTOP_MAYA = {
    "start": {"pos": [0.6, 3.1, 5.8], "lookAt": [3.2, 2.1, -2.0], "fov": 48},
    "end": {"pos": [1.6, 3.0, 5.2], "lookAt": [3.2, 2.1, -2.0], "fov": 47}
}
CAM_ROOFTOP_WIDE = {
    "start": {"pos": [1.6, 4.4, 9.6], "lookAt": [0, 2.2, -3.2], "fov": 56},
    "end": {"pos": [-1.4, 4.1, 8.8], "lookAt": [0, 2.2, -3.2], "fov": 54}
}

# Camera Presets for CyberNeonArena (beats 6..35)
CAM_ARENA_LEO = {
    "start": {"pos": [1.2, 3.1, 5.8], "lookAt": [0, 2.1, 0.4], "fov": 49},
    "end": {"pos": [-1.0, 3.0, 5.4], "lookAt": [0, 2.1, 0.4], "fov": 48}
}
CAM_ARENA_LEO_HERO = {
    "start": {"pos": [0.6, 1.5, 3.8], "lookAt": [0, 2.2, 0.4], "fov": 50},
    "end": {"pos": [-0.4, 1.6, 3.5], "lookAt": [0, 2.2, 0.4], "fov": 49}
}
CAM_ARENA_VANCE = {
    "start": {"pos": [-0.8, 3.0, 4.2], "lookAt": [-3.4, 2.1, -1.4], "fov": 48},
    "end": {"pos": [-1.5, 2.9, 3.8], "lookAt": [-3.4, 2.1, -1.4], "fov": 47}
}
CAM_ARENA_MAYA = {
    "start": {"pos": [0.8, 3.0, 4.2], "lookAt": [3.4, 2.1, -1.4], "fov": 48},
    "end": {"pos": [1.5, 2.9, 3.8], "lookAt": [3.4, 2.1, -1.4], "fov": 47}
}
CAM_ARENA_WIDE = {
    "start": {"pos": [1.5, 4.4, 8.8], "lookAt": [0, 2.2, -2.5], "fov": 56},
    "end": {"pos": [-1.4, 4.1, 8.2], "lookAt": [0, 2.2, -2.5], "fov": 54}
}
CAM_ARENA_CORE = {
    "start": {"pos": [1.2, 3.8, 2.5], "lookAt": [0, 4.2, -10.5], "fov": 54},
    "end": {"pos": [-1.0, 3.6, 2.2], "lookAt": [0, 4.2, -10.5], "fov": 52}
}
CAM_ARENA_TITAN = {
    "start": {"pos": [1.4, 2.8, 2.2], "lookAt": [0, 6.2, -14.0], "fov": 56},
    "end": {"pos": [-1.2, 3.0, 1.8], "lookAt": [0, 6.2, -14.0], "fov": 54}
}

beats_storyboard = []

for idx, b in enumerate(beat_timings):
    b_id = b["id"]
    speaker = b["speaker"]
    text = b["text"]
    
    is_rooftop = idx < 6
    scene_id = "RooftopSunset_Sunset" if is_rooftop else "CyberNeonArena_Night"
    
    # Character positioning (>= 3.2m spacing)
    if is_rooftop:
        actors = {
            "leo": {
                "pos": [0, 0.08, -1.2],
                "rotY": 0.1,
                "pose": "crossedArms",
                "face": "calmSmile"
            },
            "vance": {
                "pos": [-3.2, 0.08, -2.0],
                "rotY": 0.55,
                "pose": "talk",
                "face": "angry"
            },
            "maya": {
                "pos": [3.2, 0.08, -2.0],
                "rotY": -0.55,
                "pose": "idle",
                "face": "neutral"
            }
        }
    else:
        actors = {
            "leo": {
                "pos": [0, 0.02, 0.4],
                "rotY": 0.08,
                "pose": "crossedArms",
                "face": "smug"
            },
            "vance": {
                "pos": [-3.4, 0.02, -1.4],
                "rotY": 0.58,
                "pose": "talk",
                "face": "angry"
            },
            "maya": {
                "pos": [3.4, 0.02, -1.4],
                "rotY": -0.58,
                "pose": "idle",
                "face": "neutral"
            }
        }

    # Dynamic camera & active-speaker assignment
    monsters = []
    vfx = []

    # Calamity Titan monster logic
    if idx in [13, 14, 15, 16, 17, 18, 19, 20, 21]:
        monsters.append({
            "type": "calamity_titan",
            "position": [0, 0, -14.0],
            "rotation": [0, 0, 0],
            "scale": 1.15,
            "coreColor": "#ef4444",
            "armorColor": "#0f172a",
            "crown": True
        })
    elif idx in [30, 31]:
        # Overridden golden titan
        monsters.append({
            "type": "calamity_titan",
            "position": [0, 0, -13.5],
            "rotation": [0, 0, 0],
            "scale": 1.15,
            "coreColor": "#facc15",
            "armorColor": "#1e293b",
            "crown": True
        })

    # VFX logic
    if idx in [15, 20, 21]:
        vfx.append({
            "type": "lightning",
            "start": [0, 22, -4],
            "end": [0.4, 0, -0.4],
            "color": "#e0f2fe",
            "glowColor": "#38bdf8",
            "active": True
        })
    if idx in [14, 21]:
        vfx.append({
            "type": "floating_embers",
            "center": [0, 2.5, 0],
            "spread": [16, 10, 16],
            "count": 75,
            "color": "#38bdf8"
        })
    if idx in [28, 29, 30]:
        vfx.append({
            "type": "magic_sigil",
            "position": [0, 0.08, 0],
            "radius": 3.4,
            "color": "#facc15",
            "verticalBeam": True
        })
    if idx in [32, 33]:
        vfx.append({
            "type": "aura_ribbon",
            "position": [0, 2.0, -10.5],
            "radius": 2.2,
            "color": "#facc15",
            "strands": 4,
            "height": 4.5
        })

    # Active-speaker camera matching
    if is_rooftop:
        if speaker == "vance":
            cam = CAM_ROOFTOP_VANCE
            actors["vance"]["pose"] = "point" if idx == 1 else "talk"
            actors["vance"]["face"] = "angry"
            actors["leo"]["pose"] = "crossedArms"
            actors["leo"]["face"] = "calmSmile"
        elif speaker == "maya":
            cam = CAM_ROOFTOP_MAYA
            actors["maya"]["pose"] = "talk"
            actors["maya"]["face"] = "shocked"
            actors["leo"]["pose"] = "crossedArms"
            actors["leo"]["face"] = "calmSmile"
        else: # leo
            if idx == 0:
                cam = CAM_ROOFTOP_LEO
                actors["leo"]["pose"] = "talk"
                actors["leo"]["face"] = "smug"
            elif idx == 5:
                cam = CAM_ROOFTOP_WIDE
                actors["leo"]["pose"] = "talk"
                actors["leo"]["face"] = "calmSmile"
            else:
                cam = CAM_ROOFTOP_LEO
                actors["leo"]["pose"] = "talk"
                actors["leo"]["face"] = "smug"
    else: # CyberNeonArena
        if idx == 7: # strolling down
            cam = CAM_ARENA_LEO
            actors["leo"]["pose"] = "walk"
            actors["leo"]["face"] = "calmSmile"
        elif idx in [8, 9]: # Core reveal
            cam = CAM_ARENA_CORE
            actors["leo"]["pose"] = "talk"
            actors["leo"]["face"] = "calmSmile"
        elif idx in [13, 14, 15]: # Titan reveal
            cam = CAM_ARENA_TITAN
            actors["vance"]["pose"] = "point" if idx == 13 else "talk"
            actors["vance"]["face"] = "angry"
            actors["leo"]["pose"] = "crossedArms"
            actors["leo"]["face"] = "calmSmile"
        elif speaker == "vance":
            cam = CAM_ARENA_VANCE
            if idx in [10, 16, 19]:
                actors["vance"]["pose"] = "point"
                actors["vance"]["face"] = "angry"
            elif idx in [25, 31]:
                actors["vance"]["pose"] = "scared"
                actors["vance"]["face"] = "shocked"
            else:
                actors["vance"]["pose"] = "talk"
                actors["vance"]["face"] = "angry"
            actors["leo"]["pose"] = "crossedArms"
            actors["leo"]["face"] = "smug"
        elif speaker == "maya":
            cam = CAM_ARENA_MAYA
            actors["maya"]["pose"] = "talk"
            actors["maya"]["face"] = "shocked" if idx < 30 else "happy"
            actors["leo"]["pose"] = "crossedArms"
            actors["leo"]["face"] = "smug"
        else: # leo
            if idx in [23, 24]:
                cam = CAM_ARENA_LEO_HERO
                actors["leo"]["pose"] = "point" if idx == 23 else "talk"
                actors["leo"]["face"] = "smug"
            elif idx in [27, 28, 29]:
                cam = CAM_ARENA_LEO_HERO
                actors["leo"]["pose"] = "talk"
                actors["leo"]["face"] = "yeah"
            elif idx in [30, 31]:
                cam = CAM_ARENA_TITAN
                actors["leo"]["pose"] = "crossedArms"
                actors["leo"]["face"] = "bigSmile"
            elif idx in [32, 33]:
                cam = CAM_ARENA_WIDE
                actors["leo"]["pose"] = "talk"
                actors["leo"]["face"] = "smug"
            elif idx == 35: # finale mic drop
                cam = CAM_ARENA_LEO_HERO
                actors["leo"]["pose"] = "crossedArms"
                actors["leo"]["face"] = "smug"
                actors["vance"]["pose"] = "sad"
                actors["vance"]["face"] = "shocked"
                actors["maya"]["pose"] = "laugh"
                actors["maya"]["face"] = "bigSmile"
            else:
                cam = CAM_ARENA_LEO
                actors["leo"]["pose"] = "talk" if idx % 2 == 0 else "crossedArms"
                actors["leo"]["face"] = "smug"

    beat_entry = {
        "id": b_id,
        "scene": scene_id,
        "location": "RooftopSunset" if is_rooftop else "CyberNeonArena",
        "speaker": speaker,
        "text": text,
        "camera": cam,
        "actors": actors,
        "sceneProps": scene_props,
        "monsters": monsters,
        "vfx": vfx
    }
    beats_storyboard.append(beat_entry)

storyboard = {
    "version": "1.0",
    "title": cues.get("title", "Director Vance Locked The Quantum Core But Forgot My Master Key"),
    "captionStyle": "classic_pop",
    "characters": characters,
    "beats": beats_storyboard
}

with open('src/data/dynamic-storyboard.json', 'w') as f:
    json.dump(storyboard, f, indent=2)

print("Successfully written src/data/dynamic-storyboard.json!")
