import json

def generate_rooftop_storyboard():
    with open('src/data/dynamic-cues.json', 'r') as f:
        cues = json.load(f)
    timings = cues['beatTimings']

    characters = [
        {
            "id": "leo",
            "name": "Leo",
            "presetId": "Hero_BlueEye_Academy",
            "outfit": "School_Blazer_Girl",
            "hair": "Black_Messy_Anime",
            "skinColor": "#F5DEC9",
            "archetype": "human",
            "heightScale": 1.0,
            "wearingShades": False,
            "bevelStyle": "crisp",
            "heroUniform": "academy_navy",
            "eyeColorPower": "#38bdf8",
            "heroAccessory": {
                "emblem": "star",
                "cuffColor": "#f8fafc"
            },
            "details": {
                "watch": True
            }
        },
        {
            "id": "jax",
            "name": "Bully Jax",
            "presetId": "Billionaire_Kid_Rex",
            "outfit": "Casual_Bacon_Jacket",
            "hair": "Blonde",
            "hatPath": None,
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 1.04,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#ef4444",
            "outfitTrim": {
                "collar": True,
                "cuffs": True
            },
            "details": {
                "watch": True
            }
        },
        {
            "id": "rhea",
            "name": "Rhea",
            "presetId": "Hero_GreenEye_Ally",
            "outfit": "School_Cardigan",
            "hair": "Cute_Girl",
            "hatPath": None,
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 0.98,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#4ade80",
            "eyeColorPower": "#4ade80",
            "outfitTrim": {
                "collar": True,
                "cuffs": True
            }
        },
        {
            "id": "officer",
            "name": "Officer Vance",
            "presetId": "Officer_Miller",
            "outfit": "Police_Blue",
            "hair": "Business_Comb",
            "hatPath": "assets/accessories/hats/Police_Hat_14.glb",
            "skinColor": "#D9A173",
            "archetype": "human",
            "heightScale": 1.06,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#1e3a8a",
            "outfitTrim": {
                "collar": True,
                "belt": True
            }
        }
    ]

    # Camera presets for Rooftop terrace
    # Leo at [-2.4, 0, -3.2]
    # Jax at [2.4, 0, -3.2]
    # Rhea at [-5.2, 0, -4.5]
    # Officer Vance at [5.0, 0, -5.0]
    # SkylineBeaconTower at [0, 0, -9.5]
    # TitaniumLaserCage at [0, 0, -4.2]
    cam_presets = {
        "wideEstablishing": {
            "start": {"pos": [0.0, 3.8, 8.5], "lookAt": [0.0, 1.8, -3.5], "fov": 48},
            "end": {"pos": [0.0, 3.6, 7.8], "lookAt": [0.0, 1.8, -3.5], "fov": 47}
        },
        "towerReveal": {
            "start": {"pos": [0.0, 3.2, 7.2], "lookAt": [0.0, 4.8, -9.5], "fov": 52},
            "end": {"pos": [0.0, 3.4, 6.5], "lookAt": [0.0, 5.2, -9.5], "fov": 50}
        },
        "leoMedium": {
            "start": {"pos": [-1.6, 1.9, 1.4], "lookAt": [-2.4, 1.45, -3.2], "fov": 42},
            "end": {"pos": [-1.7, 1.88, 1.0], "lookAt": [-2.4, 1.45, -3.2], "fov": 41}
        },
        "jaxMedium": {
            "start": {"pos": [1.6, 1.9, 1.4], "lookAt": [2.4, 1.45, -3.2], "fov": 42},
            "end": {"pos": [1.55, 1.88, 1.0], "lookAt": [2.4, 1.45, -3.2], "fov": 41}
        },
        "rheaMedium": {
            "start": {"pos": [-4.0, 1.85, -0.6], "lookAt": [-5.2, 1.4, -4.5], "fov": 42},
            "end": {"pos": [-4.1, 1.83, -0.9], "lookAt": [-5.2, 1.4, -4.5], "fov": 41}
        },
        "officerMedium": {
            "start": {"pos": [3.8, 1.85, -1.0], "lookAt": [5.0, 1.45, -5.0], "fov": 42},
            "end": {"pos": [3.7, 1.83, -1.3], "lookAt": [5.0, 1.45, -5.0], "fov": 41}
        },
        "cageClose": {
            "start": {"pos": [0.0, 1.8, 0.2], "lookAt": [0.0, 1.2, -4.2], "fov": 44},
            "end": {"pos": [0.0, 1.75, -0.2], "lookAt": [0.0, 1.2, -4.2], "fov": 43}
        },
        "groupShot": {
            "start": {"pos": [0.0, 2.8, 4.5], "lookAt": [0.0, 1.6, -3.8], "fov": 46},
            "end": {"pos": [0.0, 2.7, 4.0], "lookAt": [0.0, 1.6, -3.8], "fov": 45}
        }
    }

    background_characters = [
        {"seed": 1042, "pos": [-8.2, 0.0, -4.2], "rotY": 0.8, "pose": "talk", "face": "happy"},
        {"seed": 2088, "pos": [8.2, 0.0, -4.2], "rotY": -0.8, "pose": "point", "face": "woah"},
        {"seed": 3156, "pos": [-7.5, 0.0, 2.2], "rotY": 0.3, "pose": "idle", "face": "bigSmile"},
        {"seed": 4290, "pos": [7.5, 0.0, 2.2], "rotY": -0.3, "pose": "cheer", "face": "yeah"}
    ]

    base_props = [
        {
            "type": "titanium_laser_cage",
            "position": [0.0, 0.0, -4.2],
            "rotation": [0.0, 0.0, 0.0],
            "scale": 1.05
        },
        {
            "type": "skyline_beacon_tower",
            "position": [0.0, 0.0, -9.5],
            "rotation": [0.0, 0.0, 0.0],
            "scale": 1.15
        },
        {
            "type": "trophy_cup",
            "position": [5.2, 0.0, -2.5],
            "rotation": [0.0, -0.4, 0.0],
            "scale": 1.1,
            "color": "gold"
        },
        {
            "type": "camera",
            "position": [-5.8, 0.0, -3.8],
            "rotation": [0.0, 0.6, 0.0],
            "scale": 1.0,
            "color": "black"
        },
        {
            "type": "boombox",
            "position": [-6.8, 0.0, -1.5],
            "rotation": [0.0, 0.4, 0.0],
            "scale": 1.0,
            "color": "cyan"
        }
    ]

    # Map each beat to:
    # (cam_key, leo_pose, leo_face, jax_pose, jax_face, rhea_pose, rhea_face, officer_pose, officer_face)
    beat_configs = [
        # 1: leo speaks hook (wide establishing showing laser cage and characters)
        ("wideEstablishing", "crossedArms", "smug", "point", "smug", "idle", "woah", "idle", "neutral"),
        # 2: jax speaks
        ("jaxMedium", "crossedArms", "smug", "point", "smug", "idle", "angry", "idle", "neutral"),
        # 3: jax speaks
        ("jaxMedium", "crossedArms", "calmSmile", "point", "laugh", "talk", "angry", "idle", "neutral"),
        # 4: leo speaks
        ("leoMedium", "crossedArms", "smug", "idle", "hmph", "idle", "calmSmile", "idle", "neutral"),
        # 5: rhea speaks
        ("rheaMedium", "crossedArms", "calmSmile", "point", "angry", "point", "angry", "idle", "neutral"),
        # 6: jax speaks
        ("jaxMedium", "crossedArms", "calmSmile", "point", "smug", "talk", "angry", "idle", "neutral"),
        # 7: leo speaks
        ("leoMedium", "point", "smug", "idle", "confused", "idle", "happy", "idle", "neutral"),
        # 8: jax speaks
        ("jaxMedium", "crossedArms", "calmSmile", "angry", "angry", "talk", "angry", "idle", "neutral"),
        # 9: officer enters & speaks
        ("officerMedium", "crossedArms", "calmSmile", "shocked", "shocked", "point", "woah", "talk", "angry"),
        # 10: jax speaks to officer
        ("jaxMedium", "crossedArms", "smug", "point", "smug", "idle", "angry", "idle", "angry"),
        # 11: rhea calls out jax
        ("rheaMedium", "crossedArms", "smug", "point", "angry", "point", "angry", "talk", "confused"),
        # 12: leo points to cage
        ("leoMedium", "point", "smug", "idle", "confused", "idle", "happy", "idle", "confused"),
        # 13: officer inspects cage
        ("cageClose", "crossedArms", "calmSmile", "idle", "confused", "idle", "happy", "point", "confused"),
        # 14: jax tries to cover up
        ("jaxMedium", "crossedArms", "smug", "point", "ohMy", "idle", "laugh", "idle", "hmph"),
        # 15: leo drops dollar store reveal
        ("leoMedium", "crossedArms", "yeah", "shocked", "shocked", "idle", "bigSmile", "idle", "hmph"),
        # 16: jax panics
        ("jaxMedium", "crossedArms", "smug", "angry", "scared", "idle", "bigSmile", "idle", "angry"),
        # 17: leo explains the decoy
        ("leoMedium", "point", "smug", "idle", "shocked", "idle", "happy", "nod", "calmSmile"),
        # 18: rhea announces livestream
        ("rheaMedium", "crossedArms", "smug", "point", "scared", "point", "bigSmile", "idle", "calmSmile"),
        # 19: jax shouts at camera
        ("jaxMedium", "crossedArms", "calmSmile", "angry", "angry", "idle", "smug", "talk", "angry"),
        # 20: officer asks where real drone is
        ("officerMedium", "crossedArms", "calmSmile", "idle", "scared", "idle", "happy", "talk", "neutral"),
        # 21: leo presses key fob and points up
        ("leoMedium", "point", "smug", "idle", "shocked", "point", "woah", "idle", "calmSmile"),
        # 22: tower starts glowing (tower reveal shot!)
        ("towerReveal", "crossedArms", "yeah", "point", "shocked", "point", "woah", "point", "woah"),
        # 23: rhea points to beacon platform
        ("rheaMedium", "crossedArms", "smug", "point", "scared", "point", "bigSmile", "idle", "woah"),
        # 24: leo explains real drone (tower & golden drone reveal)
        ("towerReveal", "point", "smug", "idle", "scared", "idle", "happy", "point", "calmSmile"),
        # 25: officer confirms registration
        ("officerMedium", "crossedArms", "smug", "idle", "crying", "idle", "happy", "nod", "calmSmile"),
        # 26: jax threatens tower
        ("jaxMedium", "crossedArms", "smug", "angry", "angry", "idle", "angry", "point", "angry"),
        # 27: leo dares him
        ("leoMedium", "crossedArms", "smug", "point", "scared", "idle", "happy", "idle", "angry"),
        # 28: rhea announces siren & floodlights
        ("rheaMedium", "crossedArms", "yeah", "shocked", "scared", "point", "bigSmile", "point", "angry"),
        # 29: jax panics over speakers
        ("jaxMedium", "crossedArms", "smug", "point", "scared", "idle", "laugh", "idle", "angry"),
        # 30: leo reveals live confession broadcast
        ("leoMedium", "point", "smug", "idle", "crying", "idle", "bigSmile", "talk", "angry"),
        # 31: officer disqualifies jax
        ("officerMedium", "crossedArms", "smug", "crying", "crying", "idle", "bigSmile", "point", "angry"),
        # 32: jax begs leo
        ("jaxMedium", "crossedArms", "calmSmile", "sad", "crying", "idle", "hmph", "idle", "angry"),
        # 33: leo mic-drop line
        ("leoMedium", "crossedArms", "smug", "sad", "crying", "idle", "happy", "nod", "calmSmile"),
        # 34: officer takes jax away
        ("officerMedium", "crossedArms", "smug", "idle", "crying", "idle", "happy", "point", "angry"),
        # 35: rhea crowns leo
        ("rheaMedium", "wave", "bigSmile", "idle", "crying", "cheer", "bigSmile", "nod", "happy"),
        # 36: leo finale celebration
        ("wideEstablishing", "wave", "bigSmile", "idle", "neutral", "cheer", "bigSmile", "nod", "happy"),
    ]

    storyboard_beats = []
    for i, t in enumerate(timings):
        cam_key, lp, lf, jp, jf, rp, rf, op, of = beat_configs[i]
        cam = cam_presets[cam_key]

        # Deep clone props and set active state
        props = [dict(p) for p in base_props]
        # At beat >= 22 (index 21), beacon tower activates
        if i >= 21:
            for p in props:
                if p["type"] == "skyline_beacon_tower":
                    p["label"] = "active"
        # At beat >= 31 (index 30), laser cage unlocks
        if i >= 30:
            for p in props:
                if p["type"] == "titanium_laser_cage":
                    p["label"] = "unlocked"

        beat_data = {
            "id": t["id"],
            "scene": t.get("scene", "story"),
            "location": "RooftopSunset_Sunset",
            "mood": "sunset",
            "speaker": t["speaker"],
            "text": t["text"],
            "camera": cam,
            "actors": {
                "leo": {
                    "pos": [-2.4, 0.0, -3.2],
                    "rotY": 0.35,
                    "pose": lp,
                    "face": lf
                },
                "jax": {
                    "pos": [2.4, 0.0, -3.2],
                    "rotY": -0.45,
                    "pose": jp,
                    "face": jf
                },
                "rhea": {
                    "pos": [-5.2, 0.0, -4.5],
                    "rotY": 0.55,
                    "pose": rp,
                    "face": rf
                },
                "officer": {
                    "pos": [5.0, 0.0, -5.0],
                    "rotY": -0.6,
                    "pose": op,
                    "face": of
                }
            },
            "backgroundCharacters": background_characters,
            "sceneProps": props
        }

        # Add floating embers in finale
        if i >= 34:
            beat_data["vfx"] = [
                {
                    "type": "floating_embers",
                    "position": [0, 3.0, -4.5],
                    "spread": [12, 6, 12],
                    "count": 60,
                    "color": "#facc15"
                }
            ]

        storyboard_beats.append(beat_data)

    storyboard = {
        "version": "1.0",
        "title": "Bully Jax Stole My Golden Drone Until The Rooftop Beacon Fired",
        "captionStyle": "classic_pop",
        "characters": characters,
        "beats": storyboard_beats
    }

    with open('src/data/dynamic-storyboard.json', 'w') as f:
        json.dump(storyboard, f, indent=2)
    print(f"Generated storyboard with {len(storyboard_beats)} beats.")

if __name__ == '__main__':
    generate_rooftop_storyboard()
