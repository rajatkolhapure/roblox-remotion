import json

def generate_cafeteria_storyboard():
    cues = json.load(open('src/data/dynamic-cues.json'))
    timings = cues['beatTimings']
    
    characters = [
        {
            "id": "cole",
            "name": "Cole",
            "presetId": "Hero_GoldEye_Prodigy",
            "outfit": "School_Blazer_Girl",
            "hair": "Brown_Floof",
            "skinColor": "#F5DEC9",
            "archetype": "human",
            "heightScale": 1.0,
            "wearingShades": False,
            "bevelStyle": "crisp",
            "heroUniform": "academy_navy",
            "eyeColorPower": "#facc15",
            "heroAccessory": {
                "emblem": "star",
                "cuffColor": "#f8fafc"
            },
            "details": {
                "watch": True
            }
        },
        {
            "id": "damon",
            "name": "Billionaire Damon",
            "presetId": "VIP_Heir_Julian",
            "outfit": "Businessman_Suit",
            "hair": "Blonde",
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 1.03,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#7c3aed",
            "outfitTrim": {
                "collar": True,
                "cuffs": True
            },
            "details": {
                "watch": True,
                "pocketSquare": True
            }
        },
        {
            "id": "maya",
            "name": "Maya",
            "presetId": "Hero_GreenEye_Ally",
            "outfit": "School_Cardigan",
            "hair": "Cute_Girl",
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
            "id": "marco",
            "name": "Chef Marco",
            "presetId": "Head_Chef_Marco",
            "outfit": "Chef_Checkered",
            "hair": "Brown_Floof",
            "hatPath": None,
            "skinColor": "#E6B891",
            "archetype": "human",
            "heightScale": 1.02,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#ef4444",
            "outfitTrim": {
                "collar": True,
                "cuffs": True
            }
        }
    ]

    storyboard_beats = []

    for idx, b in enumerate(timings):
        beat_num = idx + 1
        spk = b['speaker']
        text = b['text']
        
        # Location mapping:
        # Beats 1-18: CafeteriaInterior_Day (daylight streaming through high windows)
        # Beats 19-36: CafeteriaInterior_Sunset (warm amber sunset lighting upon vault reveal)
        if beat_num <= 18:
            loc = "CafeteriaInterior"
            scene = "CafeteriaInterior_Day"
            mood = "day"
        else:
            loc = "CafeteriaInterior"
            scene = "CafeteriaInterior_Sunset"
            mood = "sunset"

        # Poses & Faces logic
        if beat_num <= 12:
            # === ACT 1: DAYTIME LUNCHTIME CONFRONTATION ===
            # Cole at walkway: [-1.8, 0, -3.2], rotY: 0.35 (facing camera & Damon)
            # Damon at table one: [1.8, 0, -3.2], rotY: -0.4 (facing camera & Cole! NEVER facing backwards)
            # Maya at side: [-4.4, 0, -4.2], rotY: 0.5 (distance to Cole = 2.8)
            # Marco at kitchen counter: [3.8, 0, -6.8], rotY: -0.6
            
            if spk == "damon":
                d_pose = "point" if beat_num in [1, 3, 6, 8] else "talk"
                d_face = "smug" if beat_num in [1, 2, 3] else "angry"
                c_pose = "crossedArms"
                c_face = "calmSmile" if beat_num in [1, 2, 3] else "smug"
                my_pose = "shocked" if beat_num in [3, 6] else "idle"
                my_face = "ohMy" if beat_num in [3, 6] else "angry"
                m_pose = "idle"
                m_face = "neutral"

            elif spk == "cole":
                d_pose = "angry" if beat_num >= 10 else "idle"
                d_face = "hmph" if beat_num == 4 else "shocked" if beat_num == 10 else "angry"
                c_pose = "crossedArms" if beat_num == 4 else "point" if beat_num in [9, 10] else "talk"
                c_face = "smug" if beat_num in [9, 10] else "calmSmile"
                my_pose = "talk" if beat_num == 12 else "idle"
                my_face = "happy" if beat_num in [9, 10] else "confused"
                m_pose = "think"
                m_face = "confused"

            elif spk == "maya":
                d_pose = "smug"
                d_face = "smug"
                c_pose = "crossedArms"
                c_face = "calmSmile"
                my_pose = "point" if beat_num == 5 else "talk"
                my_face = "angry" if beat_num == 5 else "woah"
                m_pose = "shocked"
                m_face = "ohMy"

            else: # marco
                d_pose = "crossedArms"
                d_face = "smug"
                c_pose = "crossedArms"
                c_face = "calmSmile"
                my_pose = "shocked"
                my_face = "ohMy"
                m_pose = "point" if beat_num == 7 else "talk"
                m_face = "angry" if beat_num == 7 else "shocked"

            actors = {
                "cole": {"pos": [-1.8, 0, -3.2], "rotY": 0.35, "pose": c_pose, "face": c_face},
                "damon": {"pos": [1.8, 0, -3.2], "rotY": -0.4, "pose": d_pose, "face": d_face},
                "maya": {"pos": [-4.4, 0, -4.2], "rotY": 0.5, "pose": my_pose, "face": my_face},
                "marco": {"pos": [3.8, 0, -6.8], "rotY": -0.6, "pose": m_pose, "face": m_face}
            }

            # Camera Framing (Environment-First Medium / FullBody)
            if beat_num == 1:
                # Wide medium hook framing Damon at table one with Cole and cafeteria context
                cam_start = {"pos": [1.2, 2.2, 1.8], "lookAt": [1.8, 1.5, -3.2], "fov": 44}
                cam_end = {"pos": [1.15, 2.18, 1.4], "lookAt": [1.8, 1.5, -3.2], "fov": 43}
            elif spk == "damon":
                cam_start = {"pos": [1.2, 2.2, 1.8], "lookAt": [1.8, 1.5, -3.2], "fov": 43}
                cam_end = {"pos": [1.15, 2.18, 1.4], "lookAt": [1.8, 1.5, -3.2], "fov": 42}
            elif spk == "cole":
                if beat_num in [9, 10]: # Cole points back to the vault wall
                    cam_start = {"pos": [-1.4, 2.4, 1.2], "lookAt": [-0.6, 1.8, -5.5], "fov": 46}
                    cam_end = {"pos": [-1.4, 2.38, 0.8], "lookAt": [-0.6, 1.8, -5.5], "fov": 45}
                else:
                    cam_start = {"pos": [-1.2, 2.2, 1.8], "lookAt": [-1.8, 1.5, -3.2], "fov": 43}
                    cam_end = {"pos": [-1.15, 2.18, 1.4], "lookAt": [-1.8, 1.5, -3.2], "fov": 42}
            elif spk == "maya":
                cam_start = {"pos": [-3.4, 2.2, 0.4], "lookAt": [-4.4, 1.5, -4.2], "fov": 43}
                cam_end = {"pos": [-3.4, 2.18, 0.0], "lookAt": [-4.4, 1.5, -4.2], "fov": 42}
            else: # marco
                cam_start = {"pos": [2.6, 2.2, -2.6], "lookAt": [3.8, 1.6, -6.8], "fov": 43}
                cam_end = {"pos": [2.6, 2.18, -3.0], "lookAt": [3.8, 1.6, -6.8], "fov": 42}

        elif beat_num <= 19:
            # === ACT 2: COLE STEPS TO THE VAULT WALL & INSERTS KEY ===
            # Cole at vault door: [-0.8, 0, -6.0], rotY: 0.15 (offset from center so vault face is clear!)
            # Damon watching: [2.2, 0, -3.6], rotY: -0.45
            # Maya watching: [-3.8, 0, -4.5], rotY: 0.4
            # Marco watching: [3.6, 0, -6.0], rotY: -0.7
            
            if spk == "cole":
                c_pose = "point" if beat_num in [13, 15] else "crossedArms" if beat_num == 18 else "yeah"
                c_face = "smug" if beat_num in [13, 15, 18] else "yeah"
                d_pose = "shocked" if beat_num >= 16 else "angry"
                d_face = "shocked" if beat_num >= 16 else "hmph"
                my_pose = "idle"
                my_face = "bigSmile"
                m_pose = "talk" if beat_num == 16 else "idle"
                m_face = "happy"

            elif spk == "damon":
                c_pose = "crossedArms"
                c_face = "calmSmile"
                d_pose = "point" if beat_num == 14 else "talk"
                d_face = "angry" if beat_num == 14 else "scared"
                my_pose = "shocked"
                my_face = "ohMy"
                m_pose = "idle"
                m_face = "neutral"

            else: # marco (beat 16)
                c_pose = "crossedArms"
                c_face = "smug"
                d_pose = "shocked"
                d_face = "shocked"
                my_pose = "shocked"
                my_face = "woah"
                m_pose = "point"
                m_face = "woah"

            actors = {
                "cole": {"pos": [-0.8, 0, -6.0], "rotY": 0.15, "pose": c_pose, "face": c_face},
                "damon": {"pos": [2.2, 0, -3.6], "rotY": -0.45, "pose": d_pose, "face": d_face},
                "maya": {"pos": [-3.8, 0, -4.5], "rotY": 0.4, "pose": my_pose, "face": my_face},
                "marco": {"pos": [3.6, 0, -6.0], "rotY": -0.7, "pose": m_pose, "face": m_face}
            }

            if beat_num == 19: # Vault bolts unlocking reveal - medium wide
                cam_start = {"pos": [0, 2.5, -1.5], "lookAt": [0, 1.8, -8.0], "fov": 46}
                cam_end = {"pos": [0, 2.45, -2.0], "lookAt": [0, 1.8, -8.0], "fov": 45}
            elif spk == "cole":
                cam_start = {"pos": [-0.2, 2.3, -1.6], "lookAt": [-0.8, 1.6, -6.0], "fov": 44}
                cam_end = {"pos": [-0.2, 2.25, -2.0], "lookAt": [-0.8, 1.6, -6.0], "fov": 43}
            elif spk == "damon":
                cam_start = {"pos": [1.4, 2.2, 1.2], "lookAt": [2.2, 1.5, -3.6], "fov": 43}
                cam_end = {"pos": [1.4, 2.18, 0.8], "lookAt": [2.2, 1.5, -3.6], "fov": 42}
            else: # marco
                cam_start = {"pos": [2.4, 2.2, -1.8], "lookAt": [3.6, 1.7, -6.0], "fov": 43}
                cam_end = {"pos": [2.4, 2.18, -2.2], "lookAt": [3.6, 1.7, -6.0], "fov": 42}

        else:
            # === ACT 3 & 4: VAULT UNVEILED, BROADCAST & FINALE ===
            # Cole proudly to left of vault opening: [-1.8, 0, -6.0], rotY: 0.35
            # Damon reeling in defeat to right: [2.8, 0, -3.6], rotY: -0.45 (facing Cole & camera!)
            # Maya cheering at walkway: [-3.8, 0, -4.2], rotY: 0.45
            # Marco proudly standing: [3.6, 0, -5.8], rotY: -0.65
            
            if spk == "cole":
                c_pose = "point" if beat_num in [28, 35] else "crossedArms" if beat_num in [24, 26, 30] else "yeah"
                c_face = "yeah" if beat_num in [22, 36] else "smug"
                d_pose = "scared" if beat_num >= 30 else "shocked"
                d_face = "scared" if beat_num >= 30 else "shocked" if beat_num in [22, 24, 28] else "angry"
                my_pose = "bigSmile" if beat_num >= 30 else "talk"
                my_face = "bigSmile" if beat_num >= 30 else "happy"
                m_pose = "bigSmile" if beat_num >= 30 else "idle"
                m_face = "bigSmile" if beat_num >= 30 else "happy"

            elif spk == "damon":
                c_pose = "crossedArms"
                c_face = "smug"
                d_pose = "scared" if beat_num in [32, 34] else "point" if beat_num in [21, 27, 29] else "talk"
                d_face = "scared" if beat_num in [32, 34] else "hmph" if beat_num == 27 else "shocked"
                my_pose = "shocked" if beat_num < 33 else "talk"
                my_face = "woah" if beat_num < 33 else "happy"
                m_pose = "angry" if beat_num == 27 else "shocked"
                m_face = "angry" if beat_num == 27 else "shocked"

            elif spk == "maya":
                c_pose = "crossedArms"
                c_face = "smug"
                d_pose = "scared" if beat_num == 33 else "shocked"
                d_face = "scared" if beat_num == 33 else "shocked"
                my_pose = "point" if beat_num in [20, 25, 33] else "talk"
                my_face = "bigSmile" if beat_num == 33 else "happy" if beat_num == 25 else "woah"
                m_pose = "idle"
                m_face = "happy"

            else: # marco
                c_pose = "crossedArms"
                c_face = "smug"
                d_pose = "scared"
                d_face = "scared"
                my_pose = "bigSmile"
                my_face = "bigSmile"
                m_pose = "point" if beat_num == 31 else "talk"
                m_face = "angry" if beat_num == 31 else "bigSmile"

            # When Cole presses broadcast switch on beat 28, step closer to right console
            c_pos = [0.2, 0, -6.8] if beat_num == 28 else [-1.8, 0, -6.0]
            c_rot = 0.1 if beat_num == 28 else 0.35

            actors = {
                "cole": {"pos": c_pos, "rotY": c_rot, "pose": c_pose, "face": c_face},
                "damon": {"pos": [2.8, 0, -3.6], "rotY": -0.45, "pose": d_pose, "face": d_face},
                "maya": {"pos": [-3.8, 0, -4.2], "rotY": 0.45, "pose": my_pose, "face": my_face},
                "marco": {"pos": [3.6, 0, -5.8], "rotY": -0.65, "pose": m_pose, "face": m_face}
            }

            if beat_num in [20, 22, 24, 26]:
                # Grand vault interior unveiling: wide clear sightline directly to deed & food shelves
                cam_start = {"pos": [0, 2.7, 1.2], "lookAt": [0, 1.7, -7.8], "fov": 48}
                cam_end = {"pos": [0, 2.65, 0.8], "lookAt": [0, 1.7, -7.8], "fov": 47}
            elif beat_num == 28:
                # Cole pressing broadcast switch on console
                cam_start = {"pos": [-0.4, 2.3, -3.6], "lookAt": [0.6, 1.8, -7.8], "fov": 44}
                cam_end = {"pos": [-0.4, 2.25, -4.0], "lookAt": [0.6, 1.8, -7.8], "fov": 43}
            elif beat_num == 36:
                # Finale grand celebration shot
                cam_start = {"pos": [0, 2.8, 1.6], "lookAt": [0, 1.8, -6.5], "fov": 49}
                cam_end = {"pos": [0, 2.75, 1.2], "lookAt": [0, 1.8, -6.5], "fov": 48}
            elif spk == "cole":
                cam_start = {"pos": [-1.0, 2.3, -1.8], "lookAt": [-1.8, 1.6, -6.0], "fov": 43}
                cam_end = {"pos": [-1.0, 2.25, -2.2], "lookAt": [-1.8, 1.6, -6.0], "fov": 42}
            elif spk == "damon":
                # Damon panicking - medium shot from front, suit, tie, face fully visible!
                cam_start = {"pos": [2.0, 2.2, 1.0], "lookAt": [2.8, 1.5, -3.6], "fov": 43}
                cam_end = {"pos": [2.0, 2.18, 0.6], "lookAt": [2.8, 1.5, -3.6], "fov": 42}
            elif spk == "maya":
                cam_start = {"pos": [-2.8, 2.2, 0.6], "lookAt": [-3.8, 1.5, -4.2], "fov": 43}
                cam_end = {"pos": [-2.8, 2.18, 0.2], "lookAt": [-3.8, 1.5, -4.2], "fov": 42}
            else: # marco
                cam_start = {"pos": [2.4, 2.2, -1.6], "lookAt": [3.6, 1.7, -5.8], "fov": 43}
                cam_end = {"pos": [2.4, 2.18, -2.0], "lookAt": [3.6, 1.7, -5.8], "fov": 42}

        # 5 Seeded Background Students in Every Beat
        bg_characters = [
            {"seed": 1042, "pos": [-6.8, 0.0, -3.5], "rotY": 0.8, "pose": "sit", "face": "happy"},
            {"seed": 2088, "pos": [6.8, 0.0, -3.5], "rotY": -0.8, "pose": "sit", "face": "woah" if beat_num >= 20 else "confused"},
            {"seed": 3314, "pos": [-8.6, 0.0, 1.2], "rotY": 0.2, "pose": "talk", "face": "shocked" if beat_num >= 20 else "calmSmile"},
            {"seed": 4509, "pos": [6.8, 0.0, 2.5], "rotY": -1.2, "pose": "sit", "face": "bigSmile" if beat_num >= 30 else "neutral"},
            {"seed": 5891, "pos": [-5.2, 0.0, 4.2], "rotY": 0.1, "pose": "walk", "face": "yeah" if beat_num >= 30 else "neutral"}
        ]

        # Scene Props (TitanPantryVault + Cafeteria Environment Props)
        vault_label = "open" if beat_num >= 19 else "closed"
        scene_props = [
            {
                "type": "titan_pantry_vault",
                "position": [0, 0, -8.2],
                "rotation": [0, 0, 0],
                "scale": 1.05,
                "color": "#334155",
                "label": vault_label
            },
            {
                "type": "trophy_cup",
                "position": [1.8, 1.55, -2.4],
                "rotation": [0, 0.2, 0],
                "scale": 0.85,
                "color": "#facc15"
            },
            {
                "type": "potted_plant",
                "position": [-9.2, 0, -9.0],
                "rotation": [0, 0, 0],
                "scale": 1.0,
                "color": "#15803d"
            },
            {
                "type": "potted_plant",
                "position": [9.2, 0, -9.0],
                "rotation": [0, 0, 0],
                "scale": 1.0,
                "color": "#15803d"
            },
            {
                "type": "vending_machine",
                "position": [9.8, 0, 0],
                "rotation": [0, -1.57, 0],
                "scale": 1.0,
                "color": "#0284c7"
            },
            {
                "type": "trash_bin",
                "position": [-9.8, 0, -1.0],
                "rotation": [0, 1.57, 0],
                "scale": 1.0,
                "color": "#475569"
            }
        ]

        beat_data = {
            "id": b["id"],
            "scene": scene,
            "location": loc,
            "mood": mood,
            "speaker": spk,
            "text": text,
            "camera": {
                "start": cam_start,
                "end": cam_end
            },
            "actors": actors,
            "backgroundCharacters": bg_characters,
            "sceneProps": scene_props
        }

        # Celebratory floating embers in the finale (beats 35 & 36)
        if beat_num >= 35:
            beat_data["vfx"] = [
                {
                    "type": "floating_embers",
                    "position": [0, 2.5, -4.5],
                    "spread": [12, 6, 12],
                    "count": 60,
                    "color": "#facc15"
                }
            ]

        storyboard_beats.append(beat_data)

    storyboard = {
        "version": "1.0",
        "title": cues.get("title", "Billionaire Damon Bought The Cafeteria But Forgot The Founder Vault"),
        "captionStyle": "classic_pop",
        "characters": characters,
        "beats": storyboard_beats
    }

    with open('src/data/dynamic-storyboard.json', 'w') as f:
        json.dump(storyboard, f, indent=2)

    print(f"Generated {len(storyboard_beats)} beats for dynamic-storyboard.json successfully!")

if __name__ == '__main__':
    generate_cafeteria_storyboard()
