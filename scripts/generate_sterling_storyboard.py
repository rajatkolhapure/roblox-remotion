import json
import math

def generate_storyboard():
    cues = json.load(open('src/data/dynamic-cues.json'))
    timings = cues['beatTimings']
    
    characters = [
        {
            "id": "kael",
            "name": "Kael",
            "presetId": "Hero_GoldEye_Prodigy",
            "outfit": "School_Blazer_Girl",
            "hair": "Brown_Floof",
            "skinColor": "#F2CCA8",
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
            "id": "sterling",
            "name": "Judge Sterling",
            "presetId": "CEO_Sterling",
            "outfit": "Mayor_Tuxedo",
            "hair": "Brown_Floof",
            "skinColor": "#F5DEC9",
            "archetype": "human",
            "heightScale": 1.04,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#d4af37",
            "outfitTrim": {
                "collar": True,
                "belt": True
            },
            "details": {
                "watch": True,
                "pocketSquare": True
            }
        },
        {
            "id": "lyra",
            "name": "Lyra",
            "presetId": "Hero_GreenEye_Ally",
            "outfit": "School_Cardigan",
            "hair": "Cute_Girl",
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 0.98,
            "wearingShades": False,
            "bevelStyle": "crisp",
            "eyeColorPower": "#4ade80",
            "accentColor": "#4ade80",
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
        
        # Location & Scene Variant
        # Day lighting early on, switching to tense dramatic/night lighting at climax
        if beat_num <= 24:
            loc = "CourtroomInterior"
            scene = "CourtroomInterior_Day"
        else:
            loc = "CourtroomInterior"
            scene = "CourtroomInterior_Night" # triggers dramatic=true in DynamicStoryShort

        # Positions and Rotations:
        # Kael and Lyra face +Z (towards camera in well) with rotY ~ 0.08 / 0.15 so their faces & glowing eyes are directly visible!
        # Judge Sterling on elevated dais: [0.0, 0.72, -10.2], facing +Z (rotY = 0.0)
        # Kael in center well: [0.0, 0.02, -3.8], rotY = 0.08
        # Lyra at defense desk: [-2.6, 0.02, -3.8], rotY = 0.15
        # Center-to-center distance between Kael & Lyra is 2.6 units (>= 2.6 unit rule)
        # Distance to Sterling is 6.4 units (zero clipping)

        if spk == "kael":
            k_pose = "talk" if beat_num in [1, 6, 12, 18, 22, 36] else "point" if beat_num in [10, 25, 34] else "crossedArms"
            k_face = "smug" if beat_num in [1, 6, 10, 12, 18, 25, 36] else "calmSmile" if beat_num in [3, 15, 22, 34] else "yeah"
            
            st_pose = "scared" if beat_num >= 27 else "angry" if beat_num in [1, 6, 18] else "shocked" if beat_num in [12, 15, 25] else "talk"
            st_face = "scared" if beat_num >= 27 else "angry" if beat_num in [1, 6, 18] else "shocked"
            
            ly_pose = "wave" if beat_num == 36 else "shocked" if beat_num in [15, 25] else "think"
            ly_face = "bigSmile" if beat_num == 36 else "woah" if beat_num in [15, 25] else "calmSmile"
        
        elif spk == "sterling":
            k_pose = "crossedArms" if beat_num != 23 else "point"
            k_face = "smug" if beat_num < 27 else "yeah"
            
            st_pose = "scared" if beat_num >= 31 else "talk" if beat_num in [2, 5, 7, 9, 11, 14, 17, 21, 23] else "point"
            st_face = "scared" if beat_num >= 31 else "angry" if beat_num in [2, 5, 7, 9, 14, 17, 21, 23] else "shocked"
            
            ly_pose = "shocked" if beat_num in [2, 5, 14, 23] else "think"
            ly_face = "ohMy" if beat_num in [2, 5, 14] else "scared" if beat_num in [23] else "confused"
        
        else: # lyra
            k_pose = "crossedArms" if beat_num != 35 else "nod"
            k_face = "calmSmile" if beat_num < 26 else "smug" if beat_num in [32, 35] else "yeah"
            
            st_pose = "shocked" if beat_num in [4, 8, 13, 16, 19, 20] else "scared"
            st_face = "shocked" if beat_num in [4, 8, 13, 16, 19, 20] else "scared"
            
            ly_pose = "talk" if beat_num in [4, 8, 13, 16, 19, 20, 26, 29, 32, 35] else "point"
            ly_face = "woah" if beat_num in [4, 13, 16, 26, 29] else "bigSmile" if beat_num in [32, 35] else "shocked"

        actors = {
            "kael": {
                "pos": [0.0, 0.02, -3.8],
                "rotY": 0.08,
                "pose": k_pose,
                "face": k_face
            },
            "sterling": {
                "pos": [0.0, 0.72, -10.2],
                "rotY": 0.0,
                "pose": st_pose,
                "face": st_face
            },
            "lyra": {
                "pos": [-2.6, 0.02, -3.8],
                "rotY": 0.15,
                "pose": ly_pose,
                "face": ly_face
            }
        }

        # Camera Framing - Interior Clamped inside CourtroomInterior bounds:
        # minX: -10.0, maxX: 10.0, minY: 0.9, maxY: 9.0, minZ: -10.8, maxZ: 11.4
        # ACTIVE-SPEAKER RULE (ENVIRONMENT-FIRST):
        if spk == "kael":
            if beat_num == 1:
                # Direct hook shot framing Kael's confident stance in center well:
                cam_start = {"pos": [0.45, 1.95, 0.8], "lookAt": [0.0, 1.75, -3.8], "fov": 43}
                cam_end = {"pos": [0.25, 1.92, 0.4], "lookAt": [0.0, 1.75, -3.8], "fov": 42}
            elif beat_num == 12:
                # Core reveal two-shot from 3/4 angle:
                cam_start = {"pos": [2.8, 2.4, -1.0], "lookAt": [0.0, 1.8, -4.8], "fov": 48}
                cam_end = {"pos": [2.4, 2.35, -1.4], "lookAt": [0.0, 1.8, -4.8], "fov": 47}
            elif beat_num in [25]:
                # Climax power shot as relic resonates:
                cam_start = {"pos": [0.4, 1.9, 0.5], "lookAt": [0.0, 1.85, -3.8], "fov": 43}
                cam_end = {"pos": [0.2, 1.85, 0.1], "lookAt": [0.0, 1.85, -3.8], "fov": 42}
            elif beat_num == 28:
                # Celestial beam rising straight up:
                cam_start = {"pos": [1.8, 2.3, 0.4], "lookAt": [0.0, 3.2, -5.8], "fov": 52}
                cam_end = {"pos": [1.5, 2.35, 0.0], "lookAt": [0.0, 3.4, -5.8], "fov": 50}
            else:
                # Clean medium shot framing Kael's face, glowing golden eyes, and uniform:
                cam_start = {"pos": [0.4, 1.95, 0.6], "lookAt": [0.0, 1.75, -3.8], "fov": 42}
                cam_end = {"pos": [0.2, 1.92, 0.2], "lookAt": [0.0, 1.75, -3.8], "fov": 41}

        elif spk == "sterling":
            if beat_num == 2:
                # Accusation medium-wide framing Judge Sterling on dais over the mahogany bench:
                cam_start = {"pos": [-0.35, 3.3, -5.8], "lookAt": [0.0, 2.85, -10.2], "fov": 45}
                cam_end = {"pos": [-0.15, 3.25, -6.2], "lookAt": [0.0, 2.85, -10.2], "fov": 44}
            elif beat_num in [23, 24]:
                # Panicked judge lunging forward:
                cam_start = {"pos": [-0.3, 3.35, -6.0], "lookAt": [0.0, 2.8, -10.2], "fov": 43}
                cam_end = {"pos": [-0.1, 3.3, -6.5], "lookAt": [0.0, 2.8, -10.2], "fov": 42}
            elif beat_num in [31, 33]:
                # Ruined judge pleading for asylum:
                cam_start = {"pos": [-0.35, 3.2, -6.4], "lookAt": [0.0, 2.75, -10.2], "fov": 44}
                cam_end = {"pos": [-0.15, 3.15, -6.8], "lookAt": [0.0, 2.75, -10.2], "fov": 43}
            else:
                # Standard medium shot looking over the mahogany bench:
                cam_start = {"pos": [-0.35, 3.25, -6.2], "lookAt": [0.0, 2.85, -10.2], "fov": 44}
                cam_end = {"pos": [-0.15, 3.20, -6.6], "lookAt": [0.0, 2.85, -10.2], "fov": 43}

        else: # lyra
            if beat_num in [4, 8]:
                # Lyra warning Kael beside the defense desk:
                cam_start = {"pos": [-2.1, 1.95, 0.8], "lookAt": [-2.6, 1.75, -3.8], "fov": 43}
                cam_end = {"pos": [-2.3, 1.92, 0.4], "lookAt": [-2.6, 1.75, -3.8], "fov": 42}
            elif beat_num in [13, 16]:
                # Lyra reacting to the spinning gimbal rings:
                cam_start = {"pos": [-1.9, 2.1, 0.4], "lookAt": [-2.2, 1.75, -4.6], "fov": 46}
                cam_end = {"pos": [-2.1, 2.05, 0.0], "lookAt": [-2.2, 1.75, -4.6], "fov": 45}
            elif beat_num in [19, 20]:
                # Lyra pointing up at the projected hologram:
                cam_start = {"pos": [-2.0, 2.0, 0.5], "lookAt": [-2.6, 1.8, -3.8], "fov": 43}
                cam_end = {"pos": [-2.2, 1.95, 0.1], "lookAt": [-2.6, 1.8, -3.8], "fov": 42}
            else:
                cam_start = {"pos": [-2.2, 1.95, 0.6], "lookAt": [-2.6, 1.75, -3.8], "fov": 42}
                cam_end = {"pos": [-2.4, 1.92, 0.2], "lookAt": [-2.6, 1.75, -3.8], "fov": 41}

        # Scene Props for Beat:
        # Briefcase unlatched in beat 10
        # Chrono Verdict Relic appears from Beat 11 onwards right in center well at [0.0, 0.02, -5.8]!
        beat_props = []
        if beat_num >= 10:
            beat_props.append({
                "type": "briefcase",
                "position": [0.9, 0.02, -3.6],
                "color": "#94a3b8",
                "scale": 0.95
            })
        
        if beat_num >= 11:
            beat_props.append({
                "type": "chrono_verdict_core",
                "position": [0.0, 0.02, -5.8],
                "color": "#facc15",
                "label": "overload" if beat_num >= 25 else "#38bdf8",
                "scale": 1.05
            })

        # Beat VFX
        beat_vfx = []
        if beat_num in [15, 16]:
            # Initial core synchronization aura
            beat_vfx.append({
                "type": "aura_ribbon",
                "center": [0.0, 2.0, -5.8],
                "color": "#facc15",
                "scale": 1.2
            })
            beat_vfx.append({
                "type": "magic_sigil",
                "center": [0.0, 0.05, -5.8],
                "color": "#38bdf8",
                "scale": 1.4
            })
        elif beat_num in [18, 19, 20]:
            # Holographic ledger projection
            beat_vfx.append({
                "type": "magic_sigil",
                "center": [0.0, 3.8, -5.8],
                "color": "#38bdf8",
                "scale": 1.6
            })
        elif beat_num in [25, 26, 27, 28]:
            # Maximum verdict resonance & celestial beam
            beat_vfx.append({
                "type": "aura_ribbon",
                "center": [0.0, 2.2, -5.8],
                "color": "#facc15",
                "scale": 1.6
            })
            beat_vfx.append({
                "type": "lightning",
                "start": [0.0, 8.5, -5.8],
                "end": [0.0, 2.2, -5.8],
                "coreColor": "#fef08a",
                "glowColor": "#38bdf8",
                "intensity": 2.2
            })
            beat_vfx.append({
                "type": "floating_embers",
                "center": [0.0, 2.0, -5.8],
                "color": "#facc15",
                "count": 25
            })
        elif beat_num in [29, 30]:
            # High Grand Inquisitor decree
            beat_vfx.append({
                "type": "magic_sigil",
                "center": [0.0, 5.0, -8.2],
                "color": "#f59e0b",
                "scale": 2.0
            })

        beat_entry = {
            "id": f"beat_{beat_num}",
            "scene": scene,
            "location": loc,
            "speaker": spk,
            "text": text,
            "camera": {
                "start": cam_start,
                "end": cam_end
            },
            "actors": actors,
            "sceneProps": beat_props,
            "vfx": beat_vfx
        }

        storyboard_beats.append(beat_entry)

    storyboard_obj = {
        "version": "1.0",
        "title": cues.get("title", "Judge Sterling Smashed His Gavel But Forgot My Chrono Core"),
        "captionStyle": "classic_pop",
        "characters": characters,
        "beats": storyboard_beats
    }

    with open('src/data/dynamic-storyboard.json', 'w') as f:
        json.dump(storyboard_obj, f, indent=2)

    print(f"Generated storyboard with {len(storyboard_beats)} beats!")

if __name__ == '__main__':
    generate_storyboard()
