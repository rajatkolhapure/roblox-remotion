import json

def generate_diner_storyboard():
    cues = json.load(open('src/data/dynamic-cues.json'))
    timings = cues['beatTimings']
    
    characters = [
        {
            "id": "ren",
            "name": "Ren",
            "presetId": "Hero_Blindfold_Academy",
            "outfit": "School_Blazer_Girl",
            "hair": "Black_Messy_Anime",
            "skinColor": "#F5DEC9",
            "archetype": "human",
            "heightScale": 1.0,
            "wearingShades": False,
            "bevelStyle": "crisp",
            "heroUniform": "academy_navy",
            "eyeColorPower": "#f1f5f9",
            "heroAccessory": {
                "blindfold": True,
                "blindfoldColor": "#f1f5f9",
                "emblem": "eye",
                "cuffColor": "#f8fafc"
            },
            "details": {
                "watch": True
            }
        },
        {
            "id": "julian",
            "name": "Billionaire Julian",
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
            "id": "ruby",
            "name": "Ruby",
            "presetId": "Diner_Server_Ruby",
            "outfit": "Waiter_Vest",
            "hair": "Blonde_Bob",
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 0.98,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#e11d48",
            "outfitTrim": {
                "cuffs": True
            }
        },
        {
            "id": "marco",
            "name": "Chef Marco",
            "presetId": "Head_Chef_Marco",
            "outfit": "Chef_Checkered",
            "hair": "Brown_Floof",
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
        # Beats 1-18: RetroDiner_Day (bright daylight streaming through windows)
        # Beats 19-36: RetroDiner_Night (neon lit mood with pulsing jukebox arches)
        if beat_num <= 18:
            loc = "RetroDiner"
            scene = "RetroDiner_Day"
            mood = "day"
        else:
            loc = "RetroDiner"
            scene = "RetroDiner_Night"
            mood = "night"

        # Poses & Faces logic
        if beat_num <= 16:
            # === ACT 1 & 2: DAYTIME COUNTER CONFRONTATION ===
            # Ren at booth/counter: [-4.0, 0.02, -3.2], rotY: 0.8 (dist to Julian = 3.01)
            # Julian in front of counter: [-1.0, 0.02, -3.4], rotY: -2.0
            # Ruby behind counter: [-1.4, 0.02, -7.8], rotY: 0.2 (dist to Julian = 4.42)
            # Marco behind pass: [2.2, 0.02, -7.8], rotY: -0.3
            
            if spk == "julian":
                j_pose = "point" if beat_num in [1, 3, 9, 14, 16] else "talk"
                j_face = "smug" if beat_num in [1, 2] else "angry"
                r_pose = "crossedArms"
                r_face = "calmSmile" if beat_num in [1, 2] else "smug"
                rb_pose = "shocked" if beat_num in [3, 9] else "idle"
                rb_face = "ohMy" if beat_num in [3, 9] else "scared"
                m_pose = "idle"
                m_face = "neutral"

            elif spk == "ren":
                j_pose = "angry" if beat_num >= 10 else "idle"
                j_face = "hmph" if beat_num == 4 else "shocked" if beat_num in [10, 13] else "angry"
                r_pose = "crossedArms" if beat_num in [4, 8] else "point" if beat_num == 13 else "talk"
                r_face = "smug" if beat_num in [8, 10, 13] else "calmSmile"
                rb_pose = "talk" if beat_num == 12 else "calmSmile"
                rb_face = "happy" if beat_num in [8, 10] else "confused"
                m_pose = "think"
                m_face = "confused"

            elif spk == "ruby":
                j_pose = "smug"
                j_face = "smug"
                r_pose = "crossedArms"
                r_face = "calmSmile"
                rb_pose = "point" if beat_num == 5 else "talk"
                rb_face = "angry" if beat_num == 5 else "woah"
                m_pose = "shocked"
                m_face = "ohMy"

            else: # marco
                j_pose = "crossedArms"
                j_face = "smug"
                r_pose = "crossedArms"
                r_face = "calmSmile"
                rb_pose = "shocked"
                rb_face = "ohMy"
                m_pose = "point" if beat_num == 15 else "talk"
                m_face = "angry" if beat_num == 7 else "shocked"

            actors = {
                "ren": {"pos": [-4.0, 0.02, -3.2], "rotY": 0.8, "pose": r_pose, "face": r_face},
                "julian": {"pos": [-1.0, 0.02, -3.4], "rotY": -2.0, "pose": j_pose, "face": j_face},
                "ruby": {"pos": [-1.4, 0.02, -7.8], "rotY": 0.2, "pose": rb_pose, "face": rb_face},
                "marco": {"pos": [2.2, 0.02, -7.8], "rotY": -0.3, "pose": m_pose, "face": m_face}
            }

            # Camera in RetroDiner (clamped inside bounds minX:-10.2, maxX:10.2, minY:0.9, maxY:7.4, minZ:-9.4, maxZ:10.4)
            if spk == "julian":
                cam_start = {"pos": [-1.2, 1.88, 1.2], "lookAt": [-1.0, 1.58, -3.4], "fov": 44}
                cam_end = {"pos": [-1.25, 1.85, 0.7], "lookAt": [-1.0, 1.58, -3.4], "fov": 43}
            elif spk == "ren":
                if beat_num == 13: # Pointing to back corner jukebox
                    cam_start = {"pos": [-3.2, 2.05, 0.4], "lookAt": [-6.0, 1.8, -6.0], "fov": 46}
                    cam_end = {"pos": [-3.5, 2.0, -0.2], "lookAt": [-6.0, 1.8, -6.0], "fov": 45}
                else:
                    cam_start = {"pos": [-4.2, 1.88, 1.4], "lookAt": [-4.0, 1.58, -3.2], "fov": 43}
                    cam_end = {"pos": [-4.15, 1.85, 0.9], "lookAt": [-4.0, 1.58, -3.2], "fov": 42}
            elif spk == "ruby":
                cam_start = {"pos": [-1.4, 2.15, -2.8], "lookAt": [-1.4, 1.7, -7.8], "fov": 44}
                cam_end = {"pos": [-1.4, 2.1, -3.4], "lookAt": [-1.4, 1.7, -7.8], "fov": 43}
            else: # marco
                cam_start = {"pos": [2.2, 2.15, -2.8], "lookAt": [2.2, 1.7, -7.8], "fov": 44}
                cam_end = {"pos": [2.2, 2.1, -3.4], "lookAt": [2.2, 1.7, -7.8], "fov": 43}

        else:
            # === ACT 3 & 4: NIGHTTIME JUKEBOX SAFE REVEAL & CLIMAX ===
            # Ren at Jukebox Vault: [-6.4, 0.02, -6.6], rotY: 0.95
            # Julian turned toward Ren & Jukebox: [-2.0, 0.02, -4.6], rotY: -1.1 (dist = 4.83 units!)
            # Ruby behind counter: [-3.2, 0.02, -7.8], rotY: 0.4 (dist = 3.41 units)
            # Marco at kitchen pass: [1.8, 0.02, -7.8], rotY: -0.45
            
            if spk == "ren":
                j_pose = "scared" if beat_num >= 32 else "shocked" if beat_num in [24, 27, 29] else "angry"
                j_face = "scared" if beat_num >= 32 else "shocked" if beat_num in [24, 27, 29] else "hmph"
                r_pose = "point" if beat_num in [17, 19, 28] else "crossedArms"
                r_face = "yeah" if beat_num in [23, 26, 36] else "smug" if beat_num in [17, 19, 28, 33] else "calmSmile"
                rb_pose = "bigSmile" if beat_num >= 30 else "shocked"
                rb_face = "bigSmile" if beat_num >= 30 else "woah"
                m_pose = "talk" if beat_num >= 30 else "think"
                m_face = "shocked" if beat_num < 31 else "angry"

            elif spk == "julian":
                j_pose = "scared" if beat_num in [32, 35] else "point" if beat_num in [18, 21, 27, 29] else "talk"
                j_face = "scared" if beat_num in [32, 35] else "angry" if beat_num in [18, 21, 27] else "shocked"
                r_pose = "crossedArms"
                r_face = "smug"
                rb_pose = "shocked" if beat_num in [21, 24] else "bigSmile"
                rb_face = "woah" if beat_num in [21, 24] else "happy"
                m_pose = "angry" if beat_num >= 21 else "idle"
                m_face = "angry" if beat_num >= 21 else "neutral"

            elif spk == "ruby":
                j_pose = "scared" if beat_num >= 30 else "shocked"
                j_face = "scared" if beat_num >= 30 else "shocked"
                r_pose = "crossedArms"
                r_face = "smug" if beat_num >= 30 else "calmSmile"
                rb_pose = "point" if beat_num in [20, 25, 34] else "talk"
                rb_face = "woah" if beat_num in [20, 25] else "bigSmile"
                m_pose = "shocked"
                m_face = "shocked"

            else: # marco
                j_pose = "scared"
                j_face = "scared"
                r_pose = "crossedArms"
                r_face = "smug"
                rb_pose = "bigSmile"
                rb_face = "bigSmile"
                m_pose = "point" if beat_num == 31 else "talk"
                m_face = "angry" if beat_num == 31 else "shocked"

            actors = {
                "ren": {"pos": [-6.4, 0.02, -6.6], "rotY": 0.95, "pose": r_pose, "face": r_face},
                "julian": {"pos": [-2.0, 0.02, -4.6], "rotY": -1.1, "pose": j_pose, "face": j_face},
                "ruby": {"pos": [-3.2, 0.02, -7.8], "rotY": 0.4, "pose": rb_pose, "face": rb_face},
                "marco": {"pos": [1.8, 0.02, -7.8], "rotY": -0.45, "pose": m_pose, "face": m_face}
            }

            # Camera in Act 3 & 4
            if beat_num in [20, 23, 25, 26]:
                # Towering Jukebox Vault reveal
                cam_start = {"pos": [-4.8, 2.3, -3.2], "lookAt": [-8.8, 2.4, -8.0], "fov": 46}
                cam_end = {"pos": [-5.4, 2.25, -4.0], "lookAt": [-8.8, 2.4, -8.0], "fov": 45}
            elif spk == "ren":
                # Frame Ren with glowing Jukebox in background
                cam_start = {"pos": [-5.4, 2.05, -2.4], "lookAt": [-6.4, 1.65, -6.6], "fov": 45}
                cam_end = {"pos": [-5.6, 2.0, -3.0], "lookAt": [-6.4, 1.65, -6.6], "fov": 44}
            elif spk == "julian":
                # Frame panicking/angry Julian
                cam_start = {"pos": [-2.1, 1.95, -0.2], "lookAt": [-2.0, 1.6, -4.6], "fov": 44}
                cam_end = {"pos": [-2.15, 1.92, -0.7], "lookAt": [-2.0, 1.6, -4.6], "fov": 43}
            elif spk == "ruby":
                # Frame Ruby behind counter
                cam_start = {"pos": [-3.0, 2.15, -3.0], "lookAt": [-3.2, 1.7, -7.8], "fov": 44}
                cam_end = {"pos": [-3.1, 2.1, -3.6], "lookAt": [-3.2, 1.7, -7.8], "fov": 43}
            else: # marco
                # Frame Chef Marco confronting Julian
                cam_start = {"pos": [1.8, 2.15, -3.0], "lookAt": [1.8, 1.7, -7.8], "fov": 44}
                cam_end = {"pos": [1.8, 2.1, -3.6], "lookAt": [1.8, 1.7, -7.8], "fov": 43}

        # Props active on this beat:
        # Grand Jukebox Vault sits at [-8.8, 0.02, -8.0], rotY: 0.55
        # Vault opens on beat 25+
        is_vault_open = (beat_num >= 25)
        scene_props = [
            {
                "type": "grand_jukebox_vault",
                "position": [-8.8, 0.02, -8.0],
                "rotation": [0, 0.55, 0],
                "scale": 1.05,
                "color": "#7c2d12",
                "label": "open" if is_vault_open else "closed"
            },
            {
                "type": "briefcase",
                "position": [-1.8, 1.93, -6.1],
                "rotation": [0, 0.2, 0],
                "scale": 0.85,
                "color": "#16a34a"
            },
            {
                "type": "trophy_cup",
                "position": [-3.8, 1.74, -3.2],
                "scale": 0.45,
                "color": "#f43f5e"
            }
        ]

        # Optional VFX on climax beats:
        vfx = []
        if beat_num in [20, 22, 23]:
            # Neon energy pulsing around the jukebox
            vfx.append({
                "type": "magic_sigil",
                "position": [-8.8, 0.08, -8.0],
                "radius": 2.8,
                "color": "#f43f5e",
                "verticalBeam": False
            })
        elif beat_num in [33, 34]:
            # Radio broadcast waves / aura ribbon
            vfx.append({
                "type": "aura_ribbon",
                "position": [-8.8, 3.8, -8.0],
                "radius": 2.2,
                "color": "#38bdf8",
                "strands": 3,
                "height": 2.5
            })

        beat_entry = {
            "id": b['id'],
            "scene": scene,
            "location": loc,
            "mood": mood,
            "speaker": spk,
            "text": text,
            "camera": {
                "start": cam_start,
                "end": cam_end
            },
            "sceneProps": scene_props,
            "actors": actors
        }
        if vfx:
            beat_entry["vfx"] = vfx

        storyboard_beats.append(beat_entry)

    storyboard = {
        "version": "1.0",
        "title": cues.get('title', "Billionaire Julian Bought My Diner But Forgot The Jukebox Safe"),
        "captionStyle": "classic_pop",
        "characters": characters,
        "beats": storyboard_beats
    }

    with open('src/data/dynamic-storyboard.json', 'w') as f:
        json.dump(storyboard, f, indent=2)

    print(f"Generated storyboard with {len(storyboard_beats)} beats!")

if __name__ == '__main__':
    generate_diner_storyboard()
