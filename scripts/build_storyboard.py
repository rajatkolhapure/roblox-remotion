import json

cues = json.load(open('src/data/dynamic-cues.json'))
timings = cues['beatTimings']

characters = [
  {
    "id": "kael",
    "name": "Kael",
    "presetId": "Hero_BlueEye_Academy",
    "outfit": "School_Navy",
    "hair": "Black_Messy_Anime",
    "skinColor": "#F5DEC9",
    "archetype": "human",
    "heightScale": 1.0,
    "wearingShades": False,
    "bevelStyle": "crisp",
    "heroUniform": "academy_navy",
    "eyeColorPower": "#38bdf8",
    "heroAccessory": {
      "emblem": "eye",
      "cuffColor": "#f8fafc"
    },
    "details": {
      "watch": True
    }
  },
  {
    "id": "knox",
    "name": "Conductor Knox",
    "presetId": "Cyber_Hacker_Kai",
    "outfit": "Dark_Suit_Jacket",
    "hair": "Business_Comb",
    "hatPath": "assets/accessories/hats/Fedora_Of_The_Future_26.glb",
    "skinColor": "#DFC1A7",
    "archetype": "human",
    "heightScale": 1.04,
    "wearingShades": False,
    "bevelStyle": "rounded",
    "accentColor": "#ef4444",
    "outfitTrim": {
      "collar": True,
      "cuffs": True
    }
  },
  {
    "id": "sora",
    "name": "Sora",
    "presetId": "Hero_GreenEye_Ally",
    "outfit": "School_Cardigan",
    "hair": "Cute_Girl",
    "skinColor": "#F5DEC9",
    "archetype": "human",
    "heightScale": 0.98,
    "wearingShades": False,
    "bevelStyle": "crisp",
    "eyeColorPower": "#4ade80",
    "accentColor": "#4ade80",
    "outfitTrim": {
      "collar": True
    }
  }
]

storyboard_beats = []

for idx, b in enumerate(timings):
    beat_num = idx + 1
    spk = b['speaker']
    text = b['text']
    
    if beat_num <= 24:
        loc = "SubwayTrainCar"
        scene = "SubwayTrainCar_Alert"
    else:
        loc = "CyberNeonArena"
        scene = "CyberNeonArena_Night"

    # Actor positions & poses
    if loc == "SubwayTrainCar":
        if spk == "kael":
            k_pose = "talk" if beat_num in [1, 5, 9, 12, 16, 20, 21, 24] else "point" if beat_num in [10, 17] else "crossedArms"
            k_face = "smug" if beat_num in [1, 5, 9, 12, 16] else "calmSmile" if beat_num in [10, 17, 20] else "yeah"
            kn_pose = "scared" if beat_num >= 21 else "angry" if beat_num in [1, 6, 14, 19] else "talk"
            kn_face = "scared" if beat_num >= 21 else "angry"
            s_pose = "talk" if beat_num in [4, 8, 13, 15, 18, 22] else "think"
            s_face = "woah" if beat_num in [13, 18, 22] else "scared"
        elif spk == "knox":
            k_pose = "crossedArms"
            k_face = "smug"
            kn_pose = "talk" if beat_num in [2, 3, 6, 7, 11, 14, 19, 23] else "point"
            kn_face = "angry" if beat_num in [2, 3, 6, 7, 14, 19] else "shocked" if beat_num in [11, 23] else "hmph"
            s_pose = "scared" if beat_num in [2, 3, 6, 7, 14] else "think"
            s_face = "ohMy" if beat_num in [2, 3, 6, 7, 14] else "scared"
        else: # sora
            k_pose = "crossedArms" if beat_num != 20 else "talk"
            k_face = "calmSmile" if beat_num < 20 else "yeah"
            kn_pose = "angry" if beat_num < 21 else "scared"
            kn_face = "angry" if beat_num < 21 else "shocked"
            s_pose = "talk" if beat_num in [4, 8, 13, 15, 18, 22] else "shocked"
            s_face = "woah" if beat_num in [13, 18] else "shocked" if beat_num in [4, 8, 15, 22] else "scared"

        actors = {
            "kael": {"pos": [0.0, 0.02, -2.2], "rotY": 0.08, "pose": k_pose, "face": k_face},
            "knox": {"pos": [0.0, 0.02, 3.4], "rotY": 3.14, "pose": kn_pose, "face": kn_face},
            "sora": {"pos": [-1.7, 0.02, -4.6], "rotY": 0.52, "pose": s_pose, "face": s_face}
        }
        
        # Camera shots for Subway interior - clamped inside bounds:
        # bounds: minX: -3.6, maxX: 3.6, minY: 0.9, maxY: 6.1, minZ: -12.4, maxZ: 12.4
        if spk == "kael":
            if beat_num == 12:
                # Dedicated core reveal two-shot from 3/4 angle:
                cam_start = {"pos": [1.4, 2.3, 0.2], "lookAt": [-0.3, 1.8, -2.0], "fov": 48}
                cam_end = {"pos": [1.1, 2.25, -0.2], "lookAt": [-0.3, 1.8, -2.0], "fov": 47}
            else:
                # Medium shot framing Kael's head, glowing cyan eyes, and upper uniform:
                cam_start = {"pos": [0.45, 2.3, 0.6], "lookAt": [0.0, 2.1, -2.2], "fov": 46}
                cam_end = {"pos": [0.2, 2.25, 0.2], "lookAt": [0.0, 2.1, -2.2], "fov": 45}
        elif spk == "knox":
            # Frame Knox at [0.0, 0.02, 3.4] looking from aisle:
            cam_start = {"pos": [-0.35, 2.35, 0.8], "lookAt": [0.0, 1.85, 3.4], "fov": 45}
            cam_end = {"pos": [0.25, 2.3, 1.2], "lookAt": [0.0, 1.85, 3.4], "fov": 44}
        else: # sora
            # Frame Sora cleanly down the seat row without foreground character overlap:
            cam_start = {"pos": [-1.4, 2.25, -2.2], "lookAt": [-1.7, 1.75, -4.6], "fov": 46}
            cam_end = {"pos": [-1.6, 2.2, -2.6], "lookAt": [-1.7, 1.75, -4.6], "fov": 45}

        scene_props = []
        if beat_num >= 10:
            scene_props.append({
                "type": "plasma_breaker_core",
                "position": [-0.65, 0.02, -1.8],
                "scale": 0.65,
                "color": "#06b6d4",
                "label": "overload" if beat_num >= 21 else "stable"
            })
        if beat_num >= 9 and beat_num <= 16:
            scene_props.append({
                "type": "briefcase",
                "position": [0.9, 0.02, -1.4],
                "scale": 0.75,
                "color": "#0f172a"
            })

        vfx = []
        if beat_num in [21, 22, 24]:
            vfx.append({
                "type": "lightning",
                "start": [-4.5, 8.0, 0.0],
                "end": [-4.5, -2.0, 0.0],
                "color": "#e0f2fe",
                "glowColor": "#38bdf8"
            })
            vfx.append({
                "type": "lightning",
                "start": [4.5, 8.0, 2.0],
                "end": [4.5, -2.0, 2.0],
                "color": "#e0f2fe",
                "glowColor": "#22d3ee"
            })
        if beat_num in [17, 18, 20]:
            vfx.append({
                "type": "aura_ribbon",
                "position": [0.0, 1.2, 0.6],
                "radius": 1.4,
                "color": "#38bdf8",
                "strands": 3,
                "height": 2.2
            })
            
        monsters = []

    else:
        # CyberNeonArena (beats 25-37):
        if spk == "kael":
            k_pose = "talk" if beat_num in [25, 28, 32, 34, 37] else "point" if beat_num == 29 else "crossedArms"
            k_face = "smug" if beat_num in [28, 32, 34, 37] else "yeah" if beat_num in [25, 29] else "calmSmile"
            kn_pose = "scared" if beat_num in [27, 31, 36] else "talk"
            kn_face = "scared" if beat_num in [27, 31, 36] else "angry"
            s_pose = "talk" if beat_num in [26, 30, 35] else "wave" if beat_num >= 30 else "idle"
            s_face = "bigSmile" if beat_num >= 30 else "woah"
        elif spk == "knox":
            k_pose = "crossedArms"
            k_face = "smug"
            kn_pose = "talk" if beat_num in [27, 31, 33, 36] else "scared"
            kn_face = "scared" if beat_num in [27, 31, 36] else "angry" if beat_num == 33 else "shocked"
            s_pose = "crossedArms" if beat_num >= 31 else "scared"
            s_face = "smug" if beat_num >= 31 else "ohMy"
        else: # sora
            k_pose = "crossedArms"
            k_face = "calmSmile" if beat_num < 35 else "smug"
            kn_pose = "scared" if beat_num in [27, 31, 36] else "angry"
            kn_face = "scared" if beat_num in [27, 31, 36] else "shocked"
            s_pose = "talk" if beat_num in [26, 30, 35] else "happy"
            s_face = "bigSmile" if beat_num in [30, 35] else "woah"

        actors = {
            "kael": {"pos": [0.0, 0.08, -1.6], "rotY": 0.15, "pose": k_pose, "face": k_face},
            "knox": {"pos": [-3.2, 0.08, -2.4], "rotY": 0.65, "pose": kn_pose, "face": kn_face},
            "sora": {"pos": [3.2, 0.08, -2.2], "rotY": -0.65, "pose": s_pose, "face": s_face}
        }
        
        # Dynamic Camera cuts for CyberNeonArena:
        if beat_num == 25:
            # Grand wide establishing arrival shot:
            cam_start = {"pos": [1.5, 4.2, 9.8], "lookAt": [0.0, 2.5, -3.5], "fov": 52}
            cam_end = {"pos": [-1.0, 3.8, 8.4], "lookAt": [0.0, 2.5, -3.5], "fov": 50}
        elif beat_num == 29:
            # Kinetic clamps locking wide reveal:
            cam_start = {"pos": [0.0, 4.5, 10.5], "lookAt": [0.0, 2.0, -3.0], "fov": 52}
            cam_end = {"pos": [0.5, 4.0, 9.0], "lookAt": [0.0, 2.0, -3.0], "fov": 50}
        elif spk == "kael":
            cam_start = {"pos": [0.6, 2.5, 4.8], "lookAt": [0.0, 1.85, -1.6], "fov": 46}
            cam_end = {"pos": [-0.3, 2.4, 4.0], "lookAt": [0.0, 1.85, -1.6], "fov": 45}
        elif spk == "knox":
            cam_start = {"pos": [-2.2, 2.3, 2.8], "lookAt": [-3.2, 1.85, -2.4], "fov": 45}
            cam_end = {"pos": [-1.6, 2.25, 2.2], "lookAt": [-3.2, 1.85, -2.4], "fov": 44}
        else: # sora
            cam_start = {"pos": [2.2, 2.3, 2.8], "lookAt": [3.2, 1.8, -2.2], "fov": 45}
            cam_end = {"pos": [1.6, 2.25, 2.2], "lookAt": [3.2, 1.8, -2.2], "fov": 44}

        scene_props = [
            {
                "type": "plasma_breaker_core",
                "position": [0.0, 0.08, -8.5],
                "scale": 1.15,
                "color": "#06b6d4",
                "label": "overload"
            },
            {
                "type": "holo_terminal",
                "position": [1.3, 0.95, -1.3],
                "scale": 0.55,
                "color": "#22d3ee"
            }
        ]
        
        monsters = []
        if beat_num in [25, 26, 27, 28, 29]:
            monsters.append({
                "type": "calamity_titan",
                "position": [0.0, 0.0, -16.0],
                "rotation": [0.0, 0.0, 0.0],
                "scale": 1.4,
                "coreColor": "#38bdf8",
                "armorColor": "#0f172a",
                "crown": True
            })

        vfx = []
        if beat_num in [25, 26, 29]:
            vfx.append({
                "type": "lightning",
                "start": [-6.0, 22.0, -8.0],
                "end": [-2.0, 0.0, -8.0],
                "color": "#e0f2fe",
                "glowColor": "#38bdf8"
            })
            vfx.append({
                "type": "lightning",
                "start": [6.0, 22.0, -8.0],
                "end": [2.0, 0.0, -8.0],
                "color": "#e0f2fe",
                "glowColor": "#22d3ee"
            })
        if beat_num >= 29 and beat_num <= 37:
            vfx.append({
                "type": "floating_embers",
                "center": [0.0, 2.5, -2.0],
                "spread": [14.0, 8.0, 14.0],
                "count": 65,
                "color": "#38bdf8"
            })

    storyboard_beats.append({
        "id": b['id'],
        "scene": scene,
        "location": loc,
        "speaker": spk,
        "text": text,
        "camera": {
            "start": cam_start,
            "end": cam_end
        },
        "actors": actors,
        "sceneProps": scene_props,
        "monsters": monsters,
        "vfx": vfx
    })

storyboard = {
    "version": "1.0",
    "title": "Conductor Knox Locked The Midnight Express But Forgot My Plasma Breaker",
    "captionStyle": "classic_pop",
    "characters": characters,
    "beats": storyboard_beats
}

with open('src/data/dynamic-storyboard.json', 'w') as f:
    json.dump(storyboard, f, indent=2)

print(f"Successfully generated dynamic-storyboard.json with {len(storyboard_beats)} beats!")
