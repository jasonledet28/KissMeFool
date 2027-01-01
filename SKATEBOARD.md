# Laces skateboard

The shoes are the rider. Keep the front sole planted over the truck while the back shoe reaches out, pushes against the street and settles back onto the grip. Show the yellow jump meter only while loading a jump. Leave it hidden during ordinary riding.

## Try it in the park

Choose **Playtest → Scenes → Skateboard tricks** to start on the board and try as many jumps as you like. This shortcut leaves lesson and mission progress alone.

Temporary playtest access is on. You can ride immediately from Vehicles, the street or the skatepark. The separate Skate lessons activity still tracks progress. Set freeRideTest to false in Mac/skate-lessons.js to restore the ownership gate.

Meet Ollie at the skatepark entrance or choose **Physical Activity → Skate lessons**. The first day he steps into the shoes for a sidewalk push, brake and ollie. Return on a later game day for a kickflip and a spin inside the park. Come back another day for the tree slalom on Montgomery Place. Start on the left and alternate sides through all eight green gates in 18 seconds. The pale circle previews the next turn. Keep the wheels down and ease off the push between turns. A miss or timeout resets the run. The first push starts the clock.

Passing the slalom saves a checkpoint before the city lap. Ride through six circles in order within 85 seconds. Retry the same day if needed. Choose **Physical Activity → Tree slalom** to practice without changing lesson progress.

Ollie lends his board only during lessons. Passing the city lap unlocks free riding and puts his board in **Pocket → Vehicles**. Tap it there to ride or dismount outdoors between activities.

After earning the board, start **Physical Activity → Skatepark** to mount the board facing the handrail in the default layout. Hold Forward, start holding Jump as the first push gets going, then release at the foot of the approach ramp. Keep rolling straight. The board should catch the rail, slide down, land and keep moving. Land five airs to clear the activity. In free play, tap a nearby skateboard or the shoe callout above it to mount it.

| Input | Result |
| --- | --- |
| Forward | Push to accelerate. Release to coast. |
| Hold Run while riding forward | Kick faster on a skateboard or scooter, or pedal faster on a bike. The green arc shows the same stamina you use on foot. |
| Back | Brake, then roll backward. From rest, reverse immediately. |
| Left or Right | Carve. Steering reverses with travel direction, including while coasting backward. |
| Hold Jump and turn while rolling | Wheel slide. Straighten out to restore grip. On the touchscreen, Jump keeps charging. A keyboard skid uses the current Space press. |
| Tap Jump again beside a solid object such as a tree, bench, fence or step | Hold the second press to stay planted and steer. Release to spring in the new direction. The plant releases automatically at 0.75 seconds. Works on foot too. |
| Tap Jump | Small ollie. |
| Hold Jump, then release | The yellow meter fills below the board. Release for a higher ollie. The shoe tops dip slightly while the soles and deck stay down. |
| Slide off Jump on a ride | Launch immediately with one trick. Steering stays on the other thumb. |
| Jump along a rail or stoop | Catch automatically when close and aligned. Jump off or ride to the end. |
| Tap the board or the exit under the watch | Hop off. The board keeps rolling until it stops. |

On a keyboard, use W/S or Up/Down, A/D or Left/Right, and Space for Jump.

## Free skating tricks

On touch, press Jump and lift inside the circle for a plain ollie. Hold for more height. To choose a trick, slide the same finger across the top or side of Jump. The board launches when the finger crosses the edge. Steering with the other thumb doesn’t select a trick. You can lift or slide back inside without triggering another jump.

| Slide off Jump | Keyboard | Trick | What to look for |
| --- | --- | --- | --- |
| ← Left | Left | Frontside 360 | Both shoes stay planted and turn with the board. |
| ↖ Up-left | Down | 360 Shove-it | The deck spins flat under the shoes. |
| ↑ Up | Fresh Up | Kickflip | The deck rolls under both shoes. |
| ↗ Up-right | — | Heelflip | The deck rolls the other way. |
| → Right | Right | Tre Flip | The deck spins and flips at the same time. |

On the keyboard, hold Up or W through takeoff for a plain ollie. Release and press it again in the air for a Kickflip, or tap Space a second time with the direction keys released. Choose Down, Left or Right at takeoff or in the air. The first trick stays selected through landing.

In Ollie’s park lesson, swipe up for the Kickflip and left for the Spin. On a keyboard, press Space again in the air, adding a turn for the Spin. A second press near a wall still plants a foot. A rail catch ends the trick.

The bike and scooter use the same five swipe directions. Each triggers that ride’s signature move, a Tuck on the bike or a Tailwhip on the scooter. Timed scooter routes still block jumps.

## Timing and contact

- At full input, forward speed reaches 4.55 world units per second. Reverse reaches 3. Grass caps riding speed at 30% of pavement speed and sand at 20%. A push lasts 0.56 seconds. The first Run tuning increases kick cadence by 50% and forward speed limits by 25%. Jumps, grinds, slides, wheelies and timed pizza deliveries keep their existing controls. Releasing mid-push lets the rear foot finish without adding power.
- Jump power rises smoothly from 0.09 to 0.55 seconds of hold. Tap height is 0.27 units and full height is 1.36. A flat landing takes about 0.38 or 0.85 seconds respectively. Gravity rises from 13.6 on ascent to 17 on descent.
- The front shoe keeps its width and height during a push. Charge lowers only the upper by up to 8.5% of the artwork height. Restore the upper on release. Save the short compression and rebound for impact.
- Rail assistance needs speed of at least 1 unit per second and alignment within about 39 degrees. At normal scale the lateral tolerance is 0.39 units on the park rail and 0.47 on a stoop. Match the actual edited location and slope.
- Approach the lowest stair parallel to the sidewalk to grind its front edge. Jump outward down the steps beside a handrail to grind that rail. Ordinary walking and riding past should leave the stairs alone.

## Customization

Tap the callout at the Skate Shop to preview deck prints and wheel colors. Done saves the pairing. Cancel preserves the current board. Bike Repair handles bikes and scooters.

## Art and camera

Use rounded upturned ends, dark grip tape, exposed honey-colored ply, orange wheels and visible hubs. Keep the yellow smiley between the shoes, a crown at the tail and a bolt at the nose. The checker underside shows during a flip. Use flat ink and paint shapes. The chase camera should separate the shoes, clear stoop walls and keep the landing visible.

## Regression checks

1. Test pushes, braking, reverse steering, coasting and dismount at 20, 30 and 60 frames per second.
2. Compare the idle, charged, airborne and landing poses from the side and from the chase camera. Check both quick taps and long holds.
3. Ride the park rail and both stoop approaches. Repeat without jumping. Move or rotate a stair owner in the editor and check the contact again.
4. Check the meter on a board, bike and scooter at partial and full charge. On a short screen, the bar can sit beside the wheels to clear the editor dock. Check that launching, opening a menu, losing focus and getting off clear it. A canceled charge must never launch. Basketball keeps its own shot meter. Check touch controls on a device before signing off on mobile feel.
5. Hold Up through two ollies. On the third, release and press Up in the air. Only that jump should flip. Repeat on W. On touch, steer throughout the jump and verify only a Jump swipe adds a trick. Check that Tony Pigeon still does a heelflip on Up.

Movement and poses live in `Mac/Game/neighborhood.html`. Look in `Mac/ink3d.js` for the board, `Mac/street-runtime.js` for editable park pieces, and `Mac/district-runtime.js` for neighborhood stairs.
