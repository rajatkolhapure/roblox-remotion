import json
import math

def generate_vault_storyboard():
    cues = json.load(open('src/data/dynamic-cues.json'))
    timings = cues['beatTimings']
    
    characters = [
        {
            "id": "kael",
            "name": "Kael",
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
                "emblem": "eye",
                "cuffColor": "#f8fafc"
            },
            "details": {
                "watch": True
            }
        },
        {
            "id": "rex",
            "name": "Billionaire Rex",
            "presetId": "Billionaire_Kid_Rex",
            "outfit": "Mayor_Tuxedo",
            "hair": "Brown_Floof",
            "skinColor": "#F2CCA8",
            "archetype": "human",
            "heightScale": 1.02,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#f59e0b",
            "outfitTrim": {
                "collar": True,
                "belt": True,
                "cuffs": True
            },
            "details": {
                "watch": True,
                "pocketSquare": True
            }
        },
        {
            "id": "vance",
            "name": "Principal Vance",
            "presetId": "Principal_Vance",
            "outfit": "Mayor_Tuxedo",
            "hair": "Bacon_Brown",
            "skinColor": "#F5DEC9",
            "archetype": "human",
            "heightScale": 1.05,
            "wearingShades": False,
            "bevelStyle": "rounded",
            "accentColor": "#92400e",
            "outfitTrim": {
                "collar": True,
                "belt": True
            },
            "details": {
                "watch": True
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
            "heroUniform": "academy_navy",
            "eyeColorPower": "#4ade80",
            "heroAccessory": {
                "cuffColor": "#f8fafc"
            },
            "details": {
                "watch": True
            }
        }
    ]

    storyboard_beats = []

    for idx, b in enumerate(timings):
        beat_num = idx + 1
        spk = b['speaker']
        text = b['text']
        
        # Location mapping:
        # Beats 1-8: SchoolHallway_Day
        # Beats 9-18: PrincipalsOffice_Day
        # Beats 19-36: PrincipalsOffice_Night (dramatic lighting with open titan vault)
        if beat_num <= 8:
            loc = "SchoolHallway"
            scene = "SchoolHallway_Day"
        elif beat_num <= 18:
            loc = "PrincipalsOffice"
            scene = "PrincipalsOffice_Day"
        else:
            loc = "PrincipalsOffice"
            scene = "PrincipalsOffice_Night"

        # Character Positions & Poses depending on Act:
        if beat_num <= 8:
            # === ACT 1: SCHOOL HALLWAY ===
            # Hallway width X in [-5.4, 5.4], Z in [-26, 20].
            # Kael at locker: [1.6, 0.02, -4.0], facing slightly toward Rex
            # Rex confronting: [-1.4, 0.02, -4.0], facing Kael (dist = 3.0 units)
            # Vance: [0.0, 0.02, -7.2], facing down hall toward Kael & Rex (dist = 3.5 units)
            # Lyra: [3.4, 0.02, -2.0], facing center (dist to Kael = 2.69 units)
            # Spacing rule >= 2.6 units strictly maintained!

            if spk == "rex":
                r_pose = "point" if beat_num in [1, 2] else "talk"
                r_face = "smug" if beat_num == 1 else "angry"
                k_pose = "crossedArms"
                k_face = "calmSmile" if beat_num == 1 else "smug"
                v_pose = "talk" if beat_num == 2 else "idle"
                v_face = "shocked" if beat_num == 2 else "angry"
                l_pose = "shocked"
                l_face = "ohMy"

            elif spk == "vance":
                r_pose = "smug"
                r_face = "smug"
                k_pose = "crossedArms"
                k_face = "smug"
                v_pose = "point" if beat_num == 7 else "talk"
                v_face = "angry"
                l_pose = "shocked"
                l_face = "scared"

            elif spk == "kael":
                r_pose = "angry"
                r_face = "hmph"
                k_pose = "crossedArms" if beat_num == 4 else "walk"
                k_face = "smug" if beat_num == 4 else "yeah"
                v_pose = "angry"
                v_face = "angry"
                l_pose = "calmSmile"
                l_face = "calmSmile"

            else: # lyra
                r_pose = "angry"
                r_face = "angry"
                k_pose = "crossedArms"
                k_face = "calmSmile"
                v_pose = "shocked"
                v_face = "confused"
                l_pose = "talk"
                l_face = "woah"

            actors = {
                "kael": {"pos": [1.6, 0.02, -4.0], "rotY": -0.35, "pose": k_pose, "face": k_face},
                "rex": {"pos": [-1.4, 0.02, -4.0], "rotY": 0.35, "pose": r_pose, "face": r_face},
                "vance": {"pos": [0.0, 0.02, -7.2], "rotY": 0.0, "pose": v_pose, "face": v_face},
                "lyra": {"pos": [3.4, 0.02, -2.0], "rotY": -0.5, "pose": l_pose, "face": l_face}
            }

            # Camera in SchoolHallway (clamped inside bounds minX:-4.5, maxX:4.5, minY:0.8, maxY:6.6, minZ:-24.8, maxZ:19.0)
            if spk == "rex":
                # Active speaker cut: Medium shot framing Rex at locker with proper headroom
                cam_start = {"pos": [-1.2, 1.85, -0.6], "lookAt": [-1.4, 1.65, -4.0], "fov": 44}
                cam_end = {"pos": [-1.3, 1.82, -1.0], "lookAt": [-1.4, 1.65, -4.0], "fov": 43}
            elif spk == "kael":
                # Active speaker cut: Full/medium shot framing Kael with glowing blue eyes & navy uniform with headroom
                cam_start = {"pos": [1.4, 1.85, -0.6], "lookAt": [1.6, 1.65, -4.0], "fov": 44}
                cam_end = {"pos": [1.5, 1.82, -1.0], "lookAt": [1.6, 1.65, -4.0], "fov": 43}
            elif spk == "vance":
                # Active speaker cut: Corridor shot framing Principal Vance approaching
                cam_start = {"pos": [0.0, 2.05, -2.8], "lookAt": [0.0, 1.75, -7.2], "fov": 45}
                cam_end = {"pos": [0.0, 2.0, -3.2], "lookAt": [0.0, 1.75, -7.2], "fov": 44}
            else: # lyra
                # Active speaker cut: Medium shot framing Lyra speaking up
                cam_start = {"pos": [2.6, 1.8, 1.6], "lookAt": [3.4, 1.6, -2.0], "fov": 43}
                cam_end = {"pos": [2.8, 1.78, 1.2], "lookAt": [3.4, 1.6, -2.0], "fov": 42}

        elif beat_num <= 18:
            # === ACT 2: PRINCIPAL'S OFFICE (INTERROGATION) ===
            # Office bounds minX:-9.0, maxX:9.0, minZ:-8.6, maxZ:9.5
            # Desk is at z = -4.3. Vance stands behind desk at [0.0, 0.02, -5.8], rotY: 0.0
            # Kael stands in front on left at [-2.4, 0.02, -1.4], rotY: 0.2
            # Rex stands on right at [2.4, 0.02, -1.4], rotY: -0.2 (dist to Kael = 4.8 units! ZERO center occlusion!)
            # Lyra stands at [-4.8, 0.02, 0.4], rotY: 0.45 (dist to Kael = 3.0 units)
            # Spacing >= 2.6 units strictly maintained!

            if spk == "vance":
                r_pose = "smug"
                r_face = "smug"
                k_pose = "crossedArms"
                k_face = "smug"
                v_pose = "point" if beat_num == 13 else "talk"
                v_face = "angry"
                l_pose = "idle"
                l_face = "calmSmile"

            elif spk == "rex":
                r_pose = "point" if beat_num == 10 else "talk"
                r_face = "angry" if beat_num == 15 else "smug"
                k_pose = "crossedArms"
                k_face = "calmSmile"
                v_pose = "talk"
                v_face = "angry"
                l_pose = "think"
                l_face = "confused"

            elif spk == "kael":
                r_pose = "shocked" if beat_num == 18 else "angry"
                r_face = "confused" if beat_num in [16, 18] else "angry"
                k_pose = "talk" if beat_num in [11, 16] else "point" if beat_num == 18 else "crossedArms"
                k_face = "smug" if beat_num in [11, 16, 18] else "calmSmile"
                v_pose = "shocked" if beat_num == 18 else "talk"
                v_face = "shocked" if beat_num == 18 else "angry"
                l_pose = "calmSmile"
                l_face = "bigSmile" if beat_num == 18 else "calmSmile"

            else: # lyra
                r_pose = "angry"
                r_face = "angry"
                k_pose = "crossedArms"
                k_face = "calmSmile"
                v_pose = "talk"
                v_face = "confused"
                l_pose = "point" if beat_num == 14 else "talk"
                l_face = "woah"

            actors = {
                "kael": {"pos": [-2.4, 0.02, -1.4], "rotY": 0.2, "pose": k_pose, "face": k_face},
                "rex": {"pos": [2.4, 0.02, -1.4], "rotY": -0.2, "pose": r_pose, "face": r_face},
                "vance": {"pos": [0.0, 0.02, -5.8], "rotY": 0.0, "pose": v_pose, "face": v_face},
                "lyra": {"pos": [-4.8, 0.02, 0.4], "rotY": 0.45, "pose": l_pose, "face": l_face}
            }

            # Camera in PrincipalsOffice (clamped inside bounds minX:-9.0, maxX:9.0, minY:0.9, maxY:7.4, minZ:-8.6, maxZ:9.5)
            if spk == "vance":
                # Clear view down the center carpet directly to Vance behind desk (zero foreground occlusion!)
                cam_start = {"pos": [0.0, 2.1, 0.5], "lookAt": [0.0, 1.8, -5.8], "fov": 43}
                cam_end = {"pos": [0.0, 2.05, 0.1], "lookAt": [0.0, 1.8, -5.8], "fov": 42}
            elif spk == "rex":
                # Framing Rex in designer suit
                cam_start = {"pos": [2.0, 1.95, 1.8], "lookAt": [2.4, 1.65, -1.4], "fov": 43}
                cam_end = {"pos": [2.1, 1.92, 1.4], "lookAt": [2.4, 1.65, -1.4], "fov": 42}
            elif spk == "kael":
                # Framing Kael's confident stance and blue glowing eye power
                cam_start = {"pos": [-2.0, 1.95, 1.8], "lookAt": [-2.4, 1.65, -1.4], "fov": 43}
                cam_end = {"pos": [-2.1, 1.92, 1.4], "lookAt": [-2.4, 1.65, -1.4], "fov": 42}
            else: # lyra
                # Framing Lyra presenting digital logs
                cam_start = {"pos": [-3.8, 1.9, 3.4], "lookAt": [-4.8, 1.65, 0.4], "fov": 43}
                cam_end = {"pos": [-4.0, 1.88, 3.0], "lookAt": [-4.8, 1.65, 0.4], "fov": 42}

        else:
            # === ACT 3 & 4: THE TITAN VAULT SAFE REVEAL & CLIMAX ===
            # The Titan Vault Safe is positioned in the open center-right carpet area at:
            # [2.5, 0.02, 0.2], rotation: [0, -0.5, 0] (COMPLETELY CLEAR of guest chairs and desks!)
            # Kael stands beside safe: [0.8, 0.02, 0.0], rotY: 1.1 (facing safe)
            # Rex stands on left side: [-1.8, 0.02, 0.8], rotY: 0.65 (dist to Kael = 2.72 units)
            # Vance stands in front of desk: [0.0, 0.02, -2.8], rotY: 0.2 (dist to Kael = 2.91 units)
            # Lyra stands back left: [-3.8, 0.02, 2.6], rotY: 0.5 (dist to Rex = 2.69 units)
            # Spacing >= 2.6 units strictly maintained!

            if spk == "kael":
                k_pose = "point" if beat_num in [20, 25, 36] else "talk" if beat_num in [22, 29, 32] else "crossedArms"
                k_face = "smug" if beat_num in [20, 25, 29, 36] else "calmSmile" if beat_num == 22 else "yeah"
                r_pose = "scared" if beat_num >= 28 else "shocked" if beat_num in [20, 25] else "angry"
                r_face = "scared" if beat_num >= 28 else "shocked" if beat_num in [20, 25] else "hmph"
                v_pose = "shocked" if beat_num in [25, 32] else "talk"
                v_face = "shocked" if beat_num in [25, 32] else "angry"
                l_pose = "bigSmile" if beat_num == 36 else "calmSmile"
                l_face = "bigSmile" if beat_num == 36 else "calmSmile"

            elif spk == "rex":
                k_pose = "crossedArms"
                k_face = "smug"
                r_pose = "scared" if beat_num >= 28 else "shocked" if beat_num == 23 else "talk"
                r_face = "scared" if beat_num >= 28 else "ohMy" if beat_num == 23 else "angry"
                v_pose = "talk" if beat_num == 21 else "angry"
                v_face = "angry"
                l_pose = "shocked" if beat_num in [23, 34] else "think"
                l_face = "woah" if beat_num in [23, 34] else "calmSmile"

            elif spk == "vance":
                k_pose = "crossedArms"
                k_face = "smug"
                r_pose = "scared" if beat_num >= 27 else "shocked"
                r_face = "scared" if beat_num >= 27 else "ohMy"
                v_pose = "point" if beat_num == 35 else "talk"
                v_face = "shocked" if beat_num in [24, 27] else "angry"
                l_pose = "shocked" if beat_num == 24 else "point" if beat_num == 33 else "calmSmile"
                l_face = "woah" if beat_num == 24 else "bigSmile"

            else: # lyra
                k_pose = "crossedArms"
                k_face = "smug"
                r_pose = "scared" if beat_num >= 26 else "shocked"
                r_face = "scared" if beat_num >= 26 else "shocked"
                v_pose = "shocked"
                v_face = "shocked"
                l_pose = "point" if beat_num in [26, 31] else "talk"
                l_face = "woah" if beat_num == 26 else "bigSmile"

            actors = {
                "kael": {"pos": [1.0, 0.02, -0.2], "rotY": 0.1 if beat_num == 36 else 0.9, "pose": k_pose, "face": k_face},
                "rex": {"pos": [-1.8, 0.02, 0.8], "rotY": 0.65, "pose": r_pose, "face": r_face},
                "vance": {"pos": [0.0, 0.02, -2.8], "rotY": 0.2, "pose": v_pose, "face": v_face},
                "lyra": {"pos": [-3.8, 0.02, 2.6], "rotY": 0.5, "pose": l_pose, "face": l_face}
            }

            # Camera for Vault Act (100% CLEAR OF CHAIRS, WALLS, AND OPEN DOOR)
            if beat_num in [22, 24, 25]:
                # Hero setpiece reveal: direct clear framing into open Titan Vault Safe and Kael
                if beat_num == 22:
                    # Two-shot framing Kael with phone and the spinning vault wheel
                    cam_start = {"pos": [1.8, 1.9, 2.6], "lookAt": [2.1, 1.7, -0.4], "fov": 46}
                    cam_end = {"pos": [1.9, 1.88, 2.3], "lookAt": [2.1, 1.7, -0.4], "fov": 45}
                elif beat_num == 24:
                    # Direct framing into the open safe shelves
                    cam_start = {"pos": [2.2, 1.95, 2.4], "lookAt": [3.2, 1.8, -0.6], "fov": 44}
                    cam_end = {"pos": [2.3, 1.92, 2.1], "lookAt": [3.2, 1.8, -0.6], "fov": 43}
                else: # 25
                    # Kael pointing at the top shelf
                    cam_start = {"pos": [1.6, 1.95, 2.4], "lookAt": [2.4, 1.9, -0.4], "fov": 44}
                    cam_end = {"pos": [1.7, 1.92, 2.1], "lookAt": [2.4, 1.9, -0.4], "fov": 43}
            elif beat_num in [26, 27]:
                # Close evidence reveal directly on the velvet tray / watch inside open vault
                cam_start = {"pos": [2.9, 2.5, 1.4], "lookAt": [3.1, 2.5, -0.55], "fov": 38}
                cam_end = {"pos": [2.95, 2.48, 1.2], "lookAt": [3.1, 2.5, -0.55], "fov": 37}
            elif beat_num in [32, 33]:
                # Smartboard projection reveal (looking across office)
                cam_start = {"pos": [-0.4, 2.1, 2.8], "lookAt": [0.0, 2.4, -4.3], "fov": 48}
                cam_end = {"pos": [-0.2, 2.05, 2.4], "lookAt": [0.0, 2.4, -4.3], "fov": 47}
            elif beat_num == 36:
                # Finale mic drop: Kael in hero stance with floating triumph embers
                cam_start = {"pos": [1.0, 1.85, 2.6], "lookAt": [1.0, 1.65, -0.2], "fov": 42}
                cam_end = {"pos": [1.0, 1.82, 2.2], "lookAt": [1.0, 1.65, -0.2], "fov": 41}
            elif spk == "kael":
                # Active speaker cut: Kael in command beside safe
                cam_start = {"pos": [0.8, 1.85, 2.6], "lookAt": [1.0, 1.65, -0.2], "fov": 42}
                cam_end = {"pos": [0.9, 1.82, 2.2], "lookAt": [1.0, 1.65, -0.2], "fov": 41}
            elif spk == "rex":
                # Active speaker cut: Terrified Rex caught red-handed
                cam_start = {"pos": [-1.6, 1.85, 3.6], "lookAt": [-1.8, 1.65, 0.8], "fov": 43}
                cam_end = {"pos": [-1.5, 1.82, 3.2], "lookAt": [-1.8, 1.65, 0.8], "fov": 42}
            elif spk == "vance":
                # Active speaker cut: Principal Vance delivering the suspension decree
                cam_start = {"pos": [0.0, 2.05, 0.2], "lookAt": [0.0, 1.75, -2.8], "fov": 43}
                cam_end = {"pos": [0.0, 2.0, -0.2], "lookAt": [0.0, 1.75, -2.8], "fov": 42}
            else: # lyra
                # Active speaker cut: Lyra pointing out the micro-camera
                cam_start = {"pos": [-3.4, 1.85, 5.2], "lookAt": [-3.8, 1.65, 2.6], "fov": 43}
                cam_end = {"pos": [-3.5, 1.82, 4.8], "lookAt": [-3.8, 1.65, 2.6], "fov": 42}

        # Scene Props:
        beat_props = []
        if beat_num <= 8:
            # Hallway props: briefcase with stolen cash envelopes
            beat_props.append({
                "type": "briefcase",
                "position": [-0.8, 0.02, -3.8],
                "color": "#1e293b",
                "scale": 0.95
            })
        else:
            # Office props: Titan Vault Safe is explicitly visible right in the room!
            # Unlocked from Beat 22 onwards
            beat_props.append({
                "type": "titan_vault_safe",
                "position": [3.2, 0.02, -0.6],
                "rotation": [0, -0.2, 0],
                "scale": 1.05,
                "label": "open" if beat_num >= 22 else "#38bdf8"
            })
            if beat_num >= 32:
                # Projected hologram / evidence
                beat_props.append({
                    "type": "briefcase",
                    "position": [-1.8, 0.02, 0.8],
                    "color": "#d97706",
                    "scale": 0.9
                })

        # Beat VFX:
        beat_vfx = []
        if beat_num in [22, 23]:
            # Vault unlocking scan glow
            beat_vfx.append({
                "type": "magic_sigil",
                "center": [2.5, 0.08, 0.2],
                "color": "#38bdf8",
                "scale": 1.2
            })
        elif beat_num in [26, 27]:
            # Diamond watch shine / aura
            beat_vfx.append({
                "type": "aura_ribbon",
                "center": [2.4, 2.45, 0.2],
                "color": "#facc15",
                "scale": 0.8
            })
        elif beat_num in [32, 33]:
            # Smartboard recording projection beam
            beat_vfx.append({
                "type": "magic_sigil",
                "center": [0.0, 3.2, -4.3],
                "color": "#38bdf8",
                "scale": 1.5
            })
        elif beat_num in [35, 36]:
            # Finale triumph sparks
            beat_vfx.append({
                "type": "floating_embers",
                "center": [0.8, 1.8, 0.0],
                "color": "#38bdf8",
                "count": 30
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
        "title": cues.get("title", "Billionaire Rex Framed Me For Cracking The School Vault"),
        "captionStyle": "classic_pop",
        "characters": characters,
        "beats": storyboard_beats
    }

    with open('src/data/dynamic-storyboard.json', 'w') as f:
        json.dump(storyboard_obj, f, indent=2)

    print(f"Generated vault storyboard with {len(storyboard_beats)} beats!")

if __name__ == '__main__':
    generate_vault_storyboard()
