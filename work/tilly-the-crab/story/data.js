/* Build journal copy and media data for Tilly the Crab.
   Classic script (no ES modules, no fetch) for zero-CORS file:/// compatibility. */
window.CLUNKY_STORY = {
  "meta": {
    "robotName": "Tilly the Crab",
    "title": "Creating Tilly the Crab",
    "subtitle": "An exploration in using Antigravity and Gemini to build a physical robot.\nThe following are select prompts I used to build Tilly.",
    "dateRange": "Nov 1 – Dec 13, 2026",
    "heroBefore": {
      "src": "concept_sketch.jpg",
      "alt": "Original concept art"
    },
    "heroAfter": {
      "src": "assets/tilly_final.jpg",
      "alt": "Finished 3D-printed Tilly the Crab robot"
    }
  },
  "chapters": [
    {
      "id": "ch-01",
      "num": "01",
      "promptNum": 1,
      "shortLabel": "Initial Prompt",
      "title": "Initial prompt",
      "dates": "Nov 1, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Generated 3 visual body explorations (Options A, B, and C) and some drivetrain layout concepts.",
      "quote": {
        "label": "Initial Prompt",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 1 · Nov 1, 2026",
        "tone": "normal",
        "blocks": [
          "We'd like to make a crab robot.",
          "The robot will be a cute crab, that looks like the drawing attached. It will have wheels on the bottom so it can move forward and backward. There will be a third wheel, perpendicular to the other two that will allow the robot to rotate.",
          "It will be dome-shaped and it will have cute eyes with a tiny smile and it will have red curly hair with a crown. It will have two pinchers that point up in the air, and the pinchers will be able to be controlled so that on the controller that we will be designing, when the user presses a button, the pincher will close.",
          "We've never made a robot before, so we need to go through a lot of different steps here. The steps I can think of are:",
          {
            "type": "list",
            "items": [
              "designing the look of it",
              "designing the colors",
              "creating a 3D model",
              "making the 3D model an STL in Blender that we can 3D print",
              "instructions on how to assemble the 3D print",
              "instructions on what components we'll need to purchase: things like the microcontroller, the wheels, battery if we need it, gyros, any electrical pieces",
              "how we can purchase all of those pieces",
              "step-by-step instructions on how to assemble it",
              "and then finally, we'll need the ability to control the robot wirelessly. Ideally, we do this through an app on a phone, we think that will be easiest over local Wi-Fi. If you think that there's an easier way, we can go with that."
            ]
          },
          "And then finally, because we've never done this before, we probably missed a few steps, so look over our plan and let us know if there's any steps that we missed that we might need to take into account.",
          "Once we have the plan written up, tell us what the first step is and then we can do that first step. I think the first step should be designing the look of it, so let's start with a number of just renders of profile and top-down images and different layouts that we can pick from and select what our favorite one would be."
        ]
      },
      "media": [
        {
          "src": "concept_sketch.jpg",
          "label": "FIG 1.1 · Original Drawing",
          "tag": "Sketch",
          "kind": "attached",
        },
        {
          "src": "concepts/concept_option_a_tall_strut_1793555089646.jpg",
          "label": "FIG 1.2 · Option A",
          "tag": "Option A",
          "kind": "result",
        },
        {
          "src": "concepts/concept_option_b_low_rider_1793555094785.jpg",
          "label": "FIG 1.3 · Option B",
          "tag": "Option B",
          "kind": "result",
        },
        {
          "src": "concepts/concept_option_c_chibi_shell_1793555084872.jpg",
          "label": "FIG 1.4 · Option C",
          "tag": "Option C",
          "kind": "result",
        },
        {
          "src": "concepts/concept_mechanical_layouts_1793555080029.jpg",
          "label": "FIG 1.5 · Wheel Layouts",
          "tag": "Drivetrain",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-02",
      "num": "02",
      "promptNum": 2,
      "shortLabel": "Look Selection",
      "title": "Look selection (we're having so much fun)",
      "dates": "Nov 1, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Combined Option A's royal upper body with Option B's recessed wheels and rear caster, plus an initial preview of the tendon-pulled heart pincher.",
      "quote": {
        "label": "Prompt 2",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 2 · Nov 1, 2026",
        "tone": "normal",
        "blocks": [
          "Okay, this is a great start for the visual design. We want to go with the low-riding glider style. We don't like the extended wheels from Option A and Option C, so let's go with the wheels from Option B. We like the look of Option A the best. We like those colors, the hair, the eyes, the crown, and the pinchers. Option A is the best, but we like the low rider style from B for the wheels. We don't want the cute crab leg tips, the little legs on the side. We can get rid of those. For the chassis and wheel layout options, option 2 with the caster is a way better design and we definitely want to go with that one. I think we'll need to spend a little bit more time designing the crab pincher, how that works with the micro servo, but I'm not sure if we need to do that right now. Just for the design though, we like option A the best with the wheels of option B. Can you draw up a new sketch that shows these decisions?"
        ]
      },
      "media": [
        {
          "src": "concepts/concept_final_merged_design_pre_redline.jpg",
          "label": "FIG 2.1 · Merged Turnaround",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/concept_pincher_tendon_preview.jpg",
          "label": "FIG 2.2 · Tendon Pincher Preview",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-03",
      "num": "03",
      "promptNum": 3,
      "shortLabel": "Look Refinement",
      "title": "Look refinement",
      "dates": "Nov 1, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Cleaned up a bit of the slop.",
      "quote": {
        "label": "Prompt 3",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 3 · Nov 1, 2026",
        "tone": "normal",
        "blocks": [
          "I've made a couple updates to the finalized visual design. You can see in the image that I've attached, I've removed the hair on the back of the head. The units were all millimeters, which I think is incorrect; I think that would be centimeters, if anything. Some of them seemed just incorrect there, even if it was centimeters, 62 centimeters might be wrong for the depth when clearly the width would be more. Let's not worry about the sizes just yet. And then finally, on the bottom-up view, I rotated the wheels. The two main wheels should be facing in the same direction as their arms."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step1_annotated_feedback.jpg",
          "alt": "A lot of the correction is markup and feeding it back in to the model.",
          "label": "FIG 3.1 · Annotated Markup",
          "tag": "Attached",
          "kind": "attached",
          "caption": "A lot of the correction is markup and feeding it back in to the model."
        },
        {
          "src": "concepts/concept_final_v4_corrected.jpg",
          "label": "FIG 3.2 · Corrected V4 Sheet",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-04",
      "num": "04",
      "promptNum": 4,
      "shortLabel": "Color Ways",
      "title": "Color ways",
      "dates": "Nov 1, 2026",
      "accentColor": "#F29BB8",
      "resultSummary": "Got a few color variations to choose from.",
      "quote": {
        "label": "Prompt 4",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 4 · Nov 1, 2026",
        "tone": "normal",
        "blocks": [
          "Ok, on to step 2!",
          "Let's experiment with some color variations. Make 3 or 4 color variations. We currently have orange, black, grey, and cobalt blue filament at home. However, we can easily purchase any extra color we need. That's not a constraint.",
          "As for the printer, we have a Bambu X1C printer, which does support AMS, although I think I'd prefer to print separately and snap together if possible, to save print time. Perhaps for small things like the eyes we can use AMS.",
          "When we're experimenting with extra colors, let's keep in mind the Bambu Labs filament colors: https://us.store.bambulab.com/products/pla-basic-filament"
        ]
      },
      "media": [
        {
          "src": "concepts/step2_bambu_color_variations.jpg",
          "label": "FIG 4.1 · Color Variations",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/step2_bambu_multipart_split.jpg",
          "label": "FIG 4.2 · Multi-Part Split",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-05",
      "num": "05",
      "promptNum": 5,
      "shortLabel": "Hardware BOM",
      "title": "Hardware BOM guide (really cruising now!)",
      "dates": "Nov 1, 2026",
      "accentColor": "#F29BB8",
      "resultSummary": "Mapped out the full starter electronics shopping guide.",
      "quote": {
        "label": "Prompt 5",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 5 · Nov 1, 2026",
        "tone": "normal",
        "blocks": [
          "We're going to go with Palette 1, the classic coral princess. I'll purchase the pink and red filaments, but it turns out I *do* have a white for the eyes. And we also have a silk pink filament that we'd like to use for the crown. So I think we'll only need the purchase the pink and red, which is great.",
          "Let's move on to step 3 with this information!"
        ]
      },
      "media": [
        {
          "src": "concepts/step3_hardware_bom_guide.jpg",
          "label": "FIG 5.1 · Hardware BOM Guide",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-06",
      "num": "06",
      "promptNum": 8,
      "shortLabel": "First CAD",
      "title": "Initial 3D model",
      "dates": "Nov 6, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Built the first pass at a Blender model.",
      "quote": {
        "label": "Prompt 8",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 8 · Nov 6, 2026",
        "tone": "normal",
        "blocks": [
          "Ok, I've ordered those selections! Let's lock them into the design and move on to step 4!"
        ]
      },
      "media": [
        {
          "src": "concepts/step4_pincher_blueprint.jpg",
          "label": "FIG 6.1 · Early AI Pincher Blueprint",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_bottom.png",
          "label": "FIG 6.2 · First Blender Underside",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-07",
      "num": "07",
      "promptNum": 9,
      "shortLabel": "CAD Refinement",
      "title": "I mean, we can't expect the model to be perfect on the first try",
      "dates": "Nov 6, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Fixed hair, aligned eyes flush to head, better claw design.",
      "quote": {
        "label": "Prompt 9",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 9 · Nov 6, 2026",
        "tone": "normal",
        "blocks": [
          "Some feedback on the model:",
          {
            "type": "list",
            "items": [
              "After seeing it modelled, it looks weird only having the hair on the front. Let's update the design so it has hair all around.",
              "The eyes don't seem to be flush with the head. They're rotated outward a little (see the picture, which is a screenshot taken from below and to the side). I think they need to be adjusted to be more flush to make it easier to attach after printed.",
              "Is it possible to make the claws slightly larger? They're very petite on the model right now. Although, I don't know what size is too large for the mechanical design we have with our servo pulling the cord. Also, I don't like that the spring is exposed (see the attached image). The spring sits in between the claws, which makes sense, but if the claw has anything held, it'll bump into the spring, which may then break the claw mechanism. Let's find a design that encloses the spring.",
              "Which brings up the next point: the heart pincher diagram is clearly incorrect. I believe the 3d model may be more correct, but the diagram is very wrong. Please make sure the diagram and the 3d model are done correctly. This part is very important and we don't have to print it again."
            ]
          }
        ]
      },
      "media": [
        {
          "src": "concepts/user_step4_feedback_back_hair.png",
          "alt": "Blender screenshot showing the bare back of the head needing 360° hair.",
          "label": "FIG 7.1 · Missing Back Hair",
          "tag": "Attached",
          "kind": "attached",
          "caption": "Blender screenshot showing the bare back of the head needing 360° hair."
        },
        {
          "src": "concepts/user_step4_feedback_eyes_flush.png",
          "alt": "Low-angle screenshot catching eye discs tilted outward from the curved dome.",
          "label": "FIG 7.2 · Tilted Eye Discs",
          "tag": "Attached",
          "kind": "attached",
          "caption": "Low-angle screenshot catching eye discs tilted outward from the curved dome."
        },
        {
          "src": "concepts/user_step4_feedback_exposed_spring.png",
          "alt": "Screenshot flagging the vulnerable exposed spring positioned between the claw jaws.",
          "label": "FIG 7.3 · Exposed Spring",
          "tag": "Attached",
          "kind": "attached",
          "caption": "Screenshot flagging the vulnerable exposed spring positioned between the claw jaws."
        },
        {
          "src": "concepts/blender_step4_front_v1.png",
          "label": "FIG 7.4 · Updated Front CAD",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_back.png",
          "label": "FIG 7.5 · 360° Wavy Red Hair",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_side.png",
          "label": "FIG 7.6 · Side Profile CAD",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_top.png",
          "label": "FIG 7.7 · Top-Down CAD",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_eyes_closeup.png",
          "label": "FIG 7.8 · Flush Eye Close-Up",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/step4_true_cad_pincher_blueprint_v1.png",
          "label": "FIG 7.9 · True-CAD Cutaway",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-08",
      "num": "08",
      "promptNum": 12,
      "shortLabel": "3D Printing Time",
      "title": "3D printing time!",
      "dates": "Nov 7, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Exported .stls and attempted to make them supportless (did not succeed).",
      "quote": {
        "label": "Prompt 12",
        "model": "Gemini 4 Argon (High)",
        "meta": "Prompt 12 · Nov 7, 2026",
        "tone": "normal",
        "blocks": [
          "Alright! Let's get back to building the robot!",
          "I believe we're moving onto Step 5 now. So let's export the .stls and we'll start looking at them in Bambu Studio to understand how the slicer will work and what kind of supports we'll need for printing. Which brings up a good point: the best quality prints have no supports. Or, if that's impossible, they are hidden. Let's keep this in mind when we're creating the .stls!"
        ]
      },
      "media": [
        {
          "src": "concepts/step5_bambu_5plate_layout_v1.jpg",
          "label": "FIG 8.1 · 5-Plate Slicing Plan",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-09",
      "num": "09",
      "promptNum": 13,
      "shortLabel": "Claw Issues",
      "title": "Uhh.. this claw doesn't work at all",
      "dates": "Nov 12, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Created a functional claw mechanism.",
      "quote": {
        "label": "Prompt 13",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 13 · Nov 12, 2026",
        "tone": "normal",
        "blocks": [
          "I started printing some pieces and have noticed we have some issues. The most pressing one is the claw mechanism.",
          "I'm attaching a picture of the issue. On the left side of the piture is the claw resting position. The fixed portion of the claw houses the line. The line (shown in yellow) threads through the fixed part of the claw, up through the spring, into the peg shaped hole. The peg shaped hole (outlined in blue) is on the moving part of the claw. The line is secured on this hole.",
          "The idea is that when the servo spins, it pulls the thread, causing the moving part of the claw to rotate, which compresses the spring and makes the claw \"pinch\". Then, when the servo releases, the spring pushes the moving part of the claw back in to the resting position.",
          "The problem is shown on the right side in the picture. When the thread is pulled, the moving part of the claw can't rotate because the geometry doesn't allow it. The base of the moving part would need to interpenetrate the fixed part. This setup simply does not work.",
          "We need a better construction of this mechanism. The resting position of the claw should be more open and the fixed portion should have a larger cavity that allows the moving portion to rotate inside it as it compresses the spring.",
          "Please redo this."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_feedback_claw_collision.jpg",
          "label": "FIG 9.1 · Collision Diagnosis",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step4_true_cad_pincher_blueprint_v2.jpg",
          "label": "FIG 9.2 · V2 Swept-Cavity Blueprint",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_front_v2.jpg",
          "label": "FIG 9.3 · Updated Front View",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_perspective_v2.jpg",
          "label": "FIG 9.4 · Full CAD Perspective",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-10",
      "num": "10",
      "promptNum": 14,
      "shortLabel": "3D Print Issues",
      "title": "Oh no.. Gemini doesn't understand construction",
      "dates": "Nov 13, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Fixed regression on claws, developed idea of sweeping geometry to test actual assembly before export.",
      "quote": {
        "label": "Prompt 14",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 14 · Nov 13, 2026",
        "tone": "normal",
        "blocks": [
          "Yeah, this looks like it's going to work great.",
          "I've got two more intersections that I found that we need to clean up. I'm attaching pictures of both of them.",
          "First, the main dome has four \"connection nubs\" on the bottom, that I believe are supposed to attach to the baseplate. Unfortunately, they go all the way down to the bottom, which means that the base plate can't sit inside the main dome as it's supposed to. There's an intersection there. So those need to be brought up a little bit so that the base plate can slide into the main dome.",
          "Second, there's no way to put the hair on the main dome. It's supposed to slide down from the top, but it can't because it can't get around the arm holes. We need to change the hair so that it has grooves on the inside so that you can just slide it down on top of the main dome.",
          "And finally, in the latest changes to the crab claws, they ended up becoming very sharp and pointy and menacing looking. Can we go back to one of the earlier styles where it's more bubbly and rounded and cute on the pincher? We want to keep the new mechanism you made, that part's very good, we just want to round it out a little bit."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_2_dome_baseplate_bosses.jpg",
          "label": "FIG 10.1 · Intersecting Bosses",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_2_hair_shoulder_groove.jpg",
          "label": "FIG 10.2 · Hair Blocked at Shoulders",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_2_sharp_claws.png",
          "label": "FIG 10.3 · Pointy V2 Claws",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_2_fixes_verification.png",
          "label": "FIG 10.4 · 3-Panel V2 Verification",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/blender_step4_perspective.png",
          "label": "FIG 10.5 · Bubbly Claws Assembly",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-11",
      "num": "11",
      "promptNum": 16,
      "shortLabel": "Wiring Audit",
      "title": "Ok, ok, let's make sure the electronics are good",
      "dates": "Nov 14, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Created a mess of a diagram supposedly showing the layout of the electronics in the robot.",
      "quote": {
        "label": "Prompt 16",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 16 · Nov 14, 2026",
        "tone": "normal",
        "blocks": [
          "I don't want to get too far ahead of where we're at. I'm still 3D printing all the pieces and I want to focus on that. But I did just print the baseplate and I'm curious about the layout of the electronics in the baseplate. I just want to make sure that the baseplate is arranged properly right now to hold all of the electronics. Can you generate a diagram from the existing baseplate dimensions that shows where all of the individual electronics, battery component, servos, wires, everything will fit on the baseplate inside the robot? For what it's worth, we can use this diagram that you generate later in our steps, and so I don't think it's a one-off thing, I think it should be reused."
        ]
      },
      "media": [
        {
          "src": "concepts/step6_electronics_baseplate_layout_v1.png",
          "label": "FIG 11.1 · Electronics & Wiring Blueprint",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-12",
      "num": "12",
      "promptNum": 17,
      "shortLabel": "Wiring Audit (Again)",
      "title": "Lol, nope, electronics were NOT good",
      "dates": "Nov 14, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Actually used the measurements to update the model to reflect the correct sizes.",
      "quote": {
        "label": "Prompt 17",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 17 · Nov 14, 2026",
        "tone": "normal",
        "blocks": [
          "We need to focus on the baseplate. Once we get that ready and all of the electronics are comfortable in the right spot, we can move on to printing the rest of the robot. I've received all of the electronics at this point, so I am going to give you updated specs from me measuring it. Hopefully they coincide with the manufacturer's. If they don't, we'll need to make adjustments.",
          "Battery bay: 63.5mm x 70mm x 19mm. Note, the cable extends from the 70mm dimension, so more space may be required there.",
          "Servos: 22.5mm x 29mm x 12mm. Note the 22.5mm dimension has the protruding arms, which measure 32mm.",
          "Roller ball: 49mm x 32mm x 21mm. This one is tricky because we need to mount it such that it is flush with the bottom of the two large servo wheels.",
          "Expansion board: 66mm x 51mm x 14mm.",
          "ESP32 board: 28mm x 53mm x 12mm.",
          "Wheel (with tread on): 60mm x 8mm.",
          "I've attached an image of the components that I have and the respective dimensions next to them. Let's do another pass on that base plate with these dimensions to make sure that everything is lining up correctly. Let's pay particular attention to the roller ball and the servo placements."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_5_measured_electronics.jpg",
          "alt": "Measurement-annotated photo of the actual battery box, servos, roller ball, and boards.",
          "label": "FIG 12.1 · Measured Electronics",
          "tag": "Attached",
          "kind": "attached",
          "caption": "Measurement-annotated photo of the actual battery box, servos, roller ball, and boards."
        },
        {
          "src": "concepts/step6_electronics_baseplate_layout_v2_0.jpg",
          "label": "FIG 12.2 · V2 Modular Blueprint",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-13",
      "num": "13",
      "promptNum": 20,
      "shortLabel": "Power Switch?",
      "title": "Oh god you need to disassemble the robot to swap batteries?!",
      "dates": "Nov 15, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Came up with an honestly clever solution for removing the base plate to get at the batteries.",
      "quote": {
        "label": "Prompt 20",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 20 · Nov 15, 2026",
        "tone": "normal",
        "blocks": [
          "Great, everything looks like it's coming together really nicely now. The only concern I have is that the power switch for the 4xAA battery holder is now pretty buried inside the robot, which means that I'll need to disassemble the robot to swap the batteries out. I'm not sure how we can fix this, but I want to hear ideas. Don't change the 3d model right now, and don't change any of the components. Let's just brainstorm some ideas on changes we could make that would allow us to remove the battery pack or even just turn on and off the battery pack without disassembling the whole robot."
        ]
      },
      "media": [
        {
          "src": "concepts/step6_8_belly_latch_and_slider_guide.png",
          "label": "FIG 13.1 · Belly Latch & Slider CAD",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-14",
      "num": "14",
      "promptNum": 23,
      "shortLabel": "Power Switch.",
      "title": "I've got a bad feeling about this power switch",
      "dates": "Nov 15, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Built an actually functional power switch.",
      "quote": {
        "label": "Prompt 23",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 23 · Nov 15, 2026",
        "tone": "normal",
        "blocks": [
          "Okay, I want to iterate on the on-off switch a little bit.",
          "There are some small details that I would like to address. I'm attaching pictures to show them. The first picture shows that there's a flat side on the part of the switch that the user flicks, and because one side is beveled and the other side is flat, it actually falls through the slot in the baseplate. I know we were trying to set this up so that there was no supports and it could lay flat to print, but we might have to come up with a different way to print this to make sure that both sides are beveled.",
          "The second issue, in the secon photo, is similar. There is a notch that is supposed to prevent it from falling out of the base plate, but because one side is flat, it actually does fall out.",
          "And finally, the third issue is that the teeth, the pinchers that grab the on-off switch, are just the smallest amount too small. It's like a fraction of a millimeter too small, which means that the on-off switch isn't grabbed. Maybe we just need to add a half a millimeter to that.",
          "Overall, I am a little bit concerned that this mechanism is just a little too fragile. It's a really clever idea and I think it's going to work, but we need to make it a little more robust so that if it moves around or falls to the side a little bit, it can still flick the on/off switch. Let's make the teeth and mechanism overall more solid and stable."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_10_slider_flat_side.png",
          "label": "FIG 14.1 · Flat Bevel Side",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_10_slider_barb_fallout.png",
          "label": "FIG 14.2 · Barb Fallout",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_10_slider_teeth_small.png",
          "label": "FIG 14.3 · Switch Teeth Gap",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_10_robust_slider_verification.png",
          "label": "FIG 14.4 · V2.2 Slider Verification",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-15",
      "num": "15",
      "promptNum": 27,
      "shortLabel": "Arm Attachment",
      "title": "Addressing a backlog item: The arms don't attach to the body",
      "dates": "Nov 16, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Built a locking mechanism for the arms to cleanly attach to the body.",
      "quote": {
        "label": "Prompt 27",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 27 · Nov 16, 2026",
        "tone": "normal",
        "blocks": [
          "The next change that I want to pay attention to is the way that the arms attach to the body. I did a test print and they sit in there loosely, they're not very snug and secure. And even if they were a little bit more snug, I think that they might be able to wiggle out. So I think we need to come up with a little bit of a smarter mechanism for how the arms latch in and attach to the main body. And while we're doing that, let's make sure we pay attention to where the servos are, how they sit, and ultimately how they will be attached to the thread that runs through the arms."
        ]
      },
      "media": [
        {
          "src": "concepts/step6_13_arm_latch_and_sg90_guide.png",
          "label": "FIG 15.1 · V2.3 Wedge-Lock Guide",
          "tag": "Result",
          "kind": "result",
        },
        {
          "src": "concepts/step5_bambu_5plate_layout.png",
          "label": "FIG 15.2 · Updated 5-Plate Layout",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-16",
      "num": "16",
      "promptNum": 28,
      "shortLabel": "Wheel Attachment",
      "title": "Yes, it's my fault for assuming Gemini understood gravity and forces",
      "dates": "Nov 19, 2026",
      "accentColor": "#8E9089",
      "resultSummary": "Hacked up a solution for holding the wheel servos in place with an extra printed block.",
      "quote": {
        "label": "Prompt 28",
        "model": "Gemini 4 Neon (High)",
        "meta": "Prompt 28 · Nov 19, 2026",
        "tone": "normal",
        "blocks": [
          "I set the wheel servos in their baseplate locations and they fit nice and snug. But then when the robot is placed on the ground, they get pushed up because the wheels push it up. So I need a way to secure these servos in place. I don't want to make any changes to the baseplate because I already printed that and I really don't want to reprint it. And so I think what I'm looking for is I could get some very, very thin 3D printed pipes that thread through these circles and then secure the servo to the baseplate (like in picture 2). The other option is to print just a big rectangle that sits in between the holding plate and the servos. (like in picture 3) This actually works because the wires don't come out of the top of the servos, they come out the side."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_14_fs90r_cradle_view.jpg",
          "label": "FIG 16.1 · Servo Cradle View",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_14_fs90r_pin_idea.png",
          "label": "FIG 16.2 · Thin Pin Idea",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_14_fs90r_bridge_idea.png",
          "label": "FIG 16.3 · Bridge Block Idea",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_14_fs90r_holddown_bridge_guide.png",
          "label": "FIG 16.4 · 06D Hold-Down Bridge",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-17",
      "num": "17",
      "promptNum": 37,
      "shortLabel": "Webpage",
      "title": "Let's just focus on the webpage",
      "dates": "Nov 29, 2026",
      "accentColor": "#F29BB8",
      "resultSummary": "A v2 of the webpage, which was created in an earlier prompt.",
      "quote": {
        "label": "Prompt 37",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 37 · Nov 29, 2026",
        "tone": "normal",
        "blocks": [
          "Let's make some updates to the webpage. I've attached an image of the page and then used a red line to cross out the information that we don't want. Most of it is just a bunch of helper text I think is redundant.",
          "I'm noticing that there's pretty significant latency when pressing the buttons and getting a response on the robot. Sometimes it's quick, sometimes it's not. Is that just a factor of Wi-Fi, or is there any way to improve that?",
          "I think using the control stick to drive the robot is much more fun, but the analog nature of it is not working very well with the latency. Instead of it being an analog joystick, break it up into quadrants or areas. I'm attaching a picture of how I think it should work. It should be a little bit more quantized than full analog."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step8_3_ui_cleanup_markup.jpg",
          "label": "FIG 17.1 · UI Cleanup Markup",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step8_3_quantized_joystick_diagram.png",
          "label": "FIG 17.2 · Quantized Joystick Sketch",
          "tag": "Attached",
          "kind": "attached",
        }
      ]
    },
    {
      "id": "ch-18",
      "num": "18",
      "promptNum": 39,
      "shortLabel": "More Webpage",
      "title": "Some iterating on the webpage",
      "dates": "Nov 29, 2026",
      "accentColor": "#F29BB8",
      "resultSummary": "Added pincher controls.",
      "quote": {
        "label": "Prompt 39",
        "model": "Gemini 4 Neon (High)",
        "meta": "Prompt 39 · Nov 29, 2026",
        "tone": "normal",
        "blocks": [
          "Looking and feeling great!",
          "Can we make the website use the color scheme of the robot? Only use the colors we've used for the filament. And let's remove the \"WS\" for the latency readout. Just leaving it at XXms is sufficient.",
          "The next step is to start testing the pinchers! So give me some instructions on how to plug those into the expansion board and let's add some controls to the webpage.",
          "For the webpage, I've added instructions on how to update it. I think the control pad is working so well we can remove the D-pad controls altogether. And then I think we should just have an icon on the left side and the right side of the control stick that controls the left pincher and the right pincher. I've drawn pictures of just open pinchers, and then maybe when you press the open pincher, the icon switches to a closed pincher icon, and then that sends the instruction to spin the servo and close the pincher. I'm thinking the pinchers will not be an analog thing, they'll simply be binary, just open and closed."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step8_4_pincher_ui_mockup.jpg",
          "label": "FIG 18.1 · Pincher UI Mockup",
          "tag": "Attached",
          "kind": "attached",
        }
      ]
    },
    {
      "id": "ch-19",
      "num": "19",
      "promptNum": 41,
      "shortLabel": "Claw Tuning",
      "title": "Back to the claws, let's make them perfect",
      "dates": "Nov 29, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Created a flush cavity for the claw screws and a larger pocket for the springs.",
      "quote": {
        "label": "Prompt 41",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 41 · Nov 29, 2026",
        "tone": "normal",
        "blocks": [
          "Two things with the claws:",
          {
            "type": "list",
            "items": [
              "I'm using a screw to attach the two pieces of the claw together, and it fits well and works really well, but the screw pokes out from the edge. You can see in the first two pictures I'm attaching. I'd like to remodel the fixed part of the claw so that it has a little bit of a recess in it that the head of the screw can sit in.",
              "Second thing is the springs I ended up with are a little too long for the cavity inside the fixed part of the claw. I'm attaching a picture of how the spring sits up too high and makes it impossible to get the moving part of the claw assembled. I would like to increase the size of the cavity that the spring sits in so that there's more room for the moving part of the claw to fit in."
            ]
          }
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_15_screw_protruding_top.jpg",
          "label": "FIG 19.1 · Screw Protruding (Top)",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_15_screw_protruding_side.jpg",
          "label": "FIG 19.2 · Screw Protruding (Side)",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_15_spring_cavity_too_shallow.jpg",
          "label": "FIG 19.3 · Shallow Spring Pocket",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_15_claw_recess_and_deep_spring_guide.png",
          "label": "FIG 19.4 · V2.5 Wrist Upgrades",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-20",
      "num": "20",
      "promptNum": 42,
      "shortLabel": "Tendon Tube",
      "title": "Ah, the string doesn't actually go through the arm",
      "dates": "Dec 3, 2026",
      "accentColor": "#F55A74",
      "resultSummary": "Smoothed out cavity for the wire to slip down the arm without obstruction.",
      "quote": {
        "label": "Prompt 42",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 42 · Dec 3, 2026",
        "tone": "normal",
        "blocks": [
          "I'm trying to thread the line through the arm, and I can't get it threaded through because it's getting blocked by this one little part where we're connecting the cavity that holds the spring to the cavity that holds the line. This needs to be smoothed out. It has an edge here that's catching the line. Let's make this one continuous tube that goes through the arm straight up to the spring hole so when I thread the line through, there's nothing it can catch on."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_16_tendon_ledge_snag.jpg",
          "label": "FIG 20.1 · Internal Snag Ledge",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_16_smooth_tendon_tube_guide.png",
          "label": "FIG 20.2 · V2.6 Smooth Bezier Tube",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-21",
      "num": "21",
      "promptNum": 43,
      "shortLabel": "Eyes",
      "title": "The eyes were (ironically) over-engineered",
      "dates": "Dec 5, 2026",
      "accentColor": "#F29BB8",
      "resultSummary": "Just print the eyes as one print instead of trying to assemble the tiny things.",
      "quote": {
        "label": "Prompt 43",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 43 · Dec 5, 2026",
        "tone": "normal",
        "blocks": [
          "I'm having a hard time after printing the eyes getting the small pieces to stick and attach to each other. Can we change the eyes so that it's just one object? We'll use the AMS to have a multicolor filament print. I'm attaching a picture of how it should just be laid out, and we should just print a black disk, and then on top of the black disk, we'll just have a couple layers of white that are the highlights on the eye."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_17_single_piece_eye_sketch.png",
          "label": "FIG 21.1 · Single-Piece Eye Sketch",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_17_single_piece_ams_eyes_guide.png",
          "label": "FIG 21.2 · V2.7 AMS Eyes Blueprint",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-22",
      "num": "22",
      "promptNum": 47,
      "shortLabel": "Power Meltdown",
      "title": "Cricial failure: the power calculations were wrong and there's not enough power to run the chip and servos!",
      "dates": "Dec 6–7, 2026",
      "accentColor": "#C12E1F",
      "theme": "meltdown",
      "quotes": [
        {
          "label": "Prompt 47",
          "model": "Gemini 4 Neon (High)",
          "meta": "Prompt 47 · Dec 6, 2026",
          "tone": "crisis",
          "blocks": [
            "Why didn't you catch this before? Why did you ever think that using four AA batteries was going to be enough to power these four servos? This is super disappointing that we made it this far and now you understand that there's not enough power to power this robot."
          ]
        },
        {
          "label": "Prompt 53",
          "model": "Gemini 4 Neon (High)",
          "meta": "Prompt 53 · Dec 7, 2026",
          "tone": "crisis",
          "blocks": [
            "How would we recharge the robot? These battery cells look like I'd need to remove them to charge them. Gosh I'm so disappointed in you right now."
          ]
        },
        {
          "label": "Prompt 54",
          "model": "Gemini 4 Neon (High)",
          "meta": "Prompt 54 · Dec 7, 2026",
          "tone": "crisis",
          "blocks": [
            "Yes. Self-contained, rechargable, on/off, can actually power the robot we've been building (all 4 servos), and will fit in the dome with potential re-model of the base plate."
          ]
        },
        {
          "label": "Prompt 55",
          "model": "Gemini 4 Neon (High)",
          "meta": "Prompt 55 · Dec 7, 2026",
          "tone": "crisis",
          "blocks": [
            "I tried unplugging the claw servos and the 4xAA don't even power the two wheel servos. How is that possible? How did you screw this up so badly? Why would you have ever thought the 4xAA would power this robot?"
          ]
        }
      ],
      "media": []
    },
    {
      "id": "ch-23",
      "num": "23",
      "promptNum": 56,
      "shortLabel": "Battery Pivot",
      "title": "I had to buy a $30 phone battery to power the robot",
      "dates": "Dec 10, 2026",
      "accentColor": "#C12E1F",
      "resultSummary": "Replaced brownout-prone 4×AA alkalines with a regulated Anker Nano power bank.",
      "quote": {
        "label": "Prompt 56",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 56 · Dec 10, 2026",
        "tone": "normal",
        "blocks": [
          "All right, I've got everything plugged in together now, and I hooked the battery into the expansion port and tested out all the controls on the website. The pincers seem to work, but oddly, I will turn a pincer on and it will pinch and then unpinch. I don't know why that's happening. And then also, the movement doesn't seem to work pretty much at all. Occasionally, if I'm moving in a direction, I'll see a wheel twitch, but I'm not seeing any continuous movement.",
          "I've verified none of the issues happen when plugged into USB, so it's most certainly the 4AA battery pack. I'm not using rechargeables.",
          "Ok, I need you to redesign the bottom plate and electronics cradle (although the cradle might not be necessary now).",
          "I ended up buying the Anker Nano and it did require a micro-usb extension. I've verified that with that battery and the extension plugged into the expansion board, all the servos work.",
          "Here are the dimensions to work with, and I've attached two pictures that show the following:",
          "Anker Nano dimensions: 76 x 37 x 25mm.",
          "Expansion board with micro usb: 90 x 51 x 20mm.",
          "Combined Anker Nano plugged into expansion board with micro nano: 111 x 76 x 37mm.",
          "The idea with how all this will work (as demonstrated in the 3rd picture): The Anker Nano will plug into the bottom of the robot, so the base plate will need a large hole for it to fit. This overlaps with the wheel servos, so those will need to be rotated so the housing box is on the outside of the wheel, not the inside. Pay attention to where the cables come out of the servos so they're not blocked. The fixed rolling third wheel can stay in place, or it may be beneficial to move it a couple millimeters toward the edge. The Anker Nano will plug into the expansion board, which will be fixed *vertically* inside the main dome. This will need to be sturdy to hold the board in place while the battery is plugged in, so make sure the expansion board holes have screw holes in the right spots (see the picture). The easy release mechanism for removing the base plate isn't needed anymore. Because the battery needs to be removed to power the robot down, it's ok if we simply unscrew the bottom plate. Do not change the main dome model. Those already have screws in them, so we can make use of those to keep the base plate in place.",
          "It's important to get this redesign correct. Double check measurements after modelling."
        ]
      },
      "media": [
        {
          "src": "concepts/ref_step6_18_anker_and_board_dims.jpg",
          "label": "FIG 23.1 · Anker & Board Dimensions",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/ref_step6_18_combined_vertical_stack.jpg",
          "label": "FIG 23.2 · Bench-Verified Stack",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/ref_step6_18_baseplate_layout_concept.jpg",
          "label": "FIG 23.3 · Packaging Flip Sketch",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_18_anker_vertical_baseplate_guide.png",
          "label": "FIG 23.4 · V3.0 Vertical Stack CAD",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-24",
      "num": "24",
      "promptNum": 58,
      "shortLabel": "Battery Latch",
      "title": "..and the new baseplate design doesn't even hold the battery in place",
      "dates": "Dec 11, 2026",
      "accentColor": "#C12E1F",
      "resultSummary": "Added a swivel turn-latch to hold the battery in place.",
      "quote": {
        "label": "Prompt 58",
        "model": "Gemini 4 Neon (High) + Gemini 4 Hydrogen (High)",
        "meta": "Prompt 58 · Dec 11, 2026",
        "tone": "normal",
        "blocks": [
          "This looks good but I'm concerned that once the battery is plugged in the only thing that's holding it in place is the the grip and the friction of those USB ports. And so I'm concerned that just general gravity as well as usage of the robot and it driving around will cause those ports to loosen and the battery to fall out. So I'd like to come up with a solution to you know an additional support mechanism to hold that battery in place once it's plugged in. I don't want you to change anything right now. I just want to talk about the problem and can you propose some solutions for it?",
        ]
      },
      "media": [
        {
          "src": "concepts/step6_19_anker_swivel_latch_guide.png",
          "label": "FIG 24.1 · 06C Swivel Turn-Latch",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-25",
      "num": "25",
      "promptNum": 59,
      "shortLabel": "Baseplate Revisions",
      "title": "So now we're redoing the baseplate AGAIN",
      "dates": "Dec 12, 2026",
      "accentColor": "#C12E1F",
      "resultSummary": "Just a bunch of tweaks to get that last few percent done.",
      "quote": {
        "label": "Prompt 59",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 59 · Dec 12, 2026",
        "tone": "normal",
        "blocks": [
          "Ok, I've printed the base plate and the vertical board tower and there's a lot of mistakes we need to fix. Please please double and triple check your measurements when doing this modelling.",
          "First, with the base plate. I'm attaching a picture called 'baseplate_adjust'. I've taken a picture from the top and drawn over it with red. The battery housing area is a little too tight and we need to extend it 2mm. I've circled the end of the battery housing and drawn arrows. Also, the wheel servo housing areas have the support wall on the wrong side. They're blocking the wire. I've circled the support walls and drawn arrows to show they need to go to the other side.",
          "The vertical board tower is very wrong. First, the picture 'vertical_board_bottom' shows that, when the board is assembled, the cutout hole doesn't allow for the battery to plug in to the expansion board. The battery's usb-c port is on the side, not the center (see 'baseplate_adjust'). So that needs a major fix.",
          "Second, the drill holes for the screws for the expansion board to screw into the vertical board don't line up *at all*. Not even close. To help this, I've taken a picture of the expansion board ('expansion_board_drill_holes') and measured the locations of the 3 holes we need to use to screw into the vertical board. Assuming the bottom left corner in the picture is (0, 0), the holes have blue Xs on them and coordinates, in mm. Use this to measure the holes to screw into on the vertical plate."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_20_baseplate_adjust.jpg",
          "label": "FIG 25.1 · Baseplate Redlines",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_20_vertical_board_bottom.jpg",
          "label": "FIG 25.2 · Side USB-C Mismatch",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/user_step6_20_expansion_board_drill_holes.jpg",
          "label": "FIG 25.3 · Measured Drill Holes",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_20_v3_2_verified_fixes_guide.png",
          "label": "FIG 25.4 · 4-Panel V3.2 Verification",
          "tag": "Result",
          "kind": "result",
        }
      ]
    },
    {
      "id": "ch-26",
      "num": "26",
      "promptNum": 60,
      "shortLabel": "Finish Line?",
      "title": "Oh please just let all the pieces come together",
      "dates": "Dec 12, 2026",
      "accentColor": "#C12E1F",
      "resultSummary": "Adjusted the screw holes for the expansion board to fit snug on the vertical board.",
      "quote": {
        "label": "Prompt 60",
        "model": "Gemini 4 Carbon (High)",
        "meta": "Prompt 60 · Dec 12, 2026",
        "tone": "normal",
        "blocks": [
          "The base plate is fitting nicely now. We just have one very small tweak we need to make to the vertical board tower and then I think we're finished.",
          "I'm attaching a picture. It shows the expansion board sitting on the vertical board tower. I've circled the holes that line up with the expansion board. You can see that the holes are relatively in the right spots, but they're shifted up about 1.5 to 2mm too high. So all we need to do is move those holes down about 2mm.",
          "Let's update the model to move those holes down and then re-export the .stl for the vertical tower. Nothing else needs to change."
        ]
      },
      "media": [
        {
          "src": "concepts/user_step6_21_tower_holes_2mm_high.jpg",
          "label": "FIG 26.1 · Holes 2 mm High",
          "tag": "Attached",
          "kind": "attached",
        },
        {
          "src": "concepts/step6_21_v3_3_tower_2mm_lower_guide.png",
          "label": "FIG 26.2 · V3.3 Tower Update",
          "tag": "Result",
          "kind": "result",
        }
      ]
    }
  ],
  "firstRun": {
    "title": "First run (Success!)",
    "date": "Dec 13, 2026",
    "videoSrc": "assets/first_run_web.mp4",
    "posterSrc": "assets/tilly_final.jpg",
    "gallery": [
      {
        "src": "assets/tilly_final.jpg",
        "label": "Tilly the Crab",
        "tag": "Final Build",
      },
      {
        "src": "assets/web_controls.png",
        "tag": "Web Controls",
        "caption": "Web interface for controlling Tilly."
      }
    ]
  }
};
