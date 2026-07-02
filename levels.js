// levels.js - Redesigned levels containing extra pistons, traps, spikes at wind ends, and Level 3 deception structures.

const LEVELS = [
  // ==========================================================
  // LEVEL 1: Tutorial Rage (Length: 4000px)
  // ==========================================================
  {
    id: 1,
    name: "1. Tutorial Rage",
    width: 4000,
    height: 700,
    startPoint: { x: 100, y: 350 },
    exitPoint: { x: 3750, y: 350, originalX: 3750, originalY: 350, radius: 25 },
    walls: [
      // Standard dividers & pistons (Significantly increased difficulty!)
      { x: 500, y: 150, w: 80, h: 250, color: '#d8c3a5' },
      { x: 900, y: 300, w: 80, h: 400, color: '#d8c3a5', id: 'lvl1_piston' },
      { x: 1300, y: -410, w: 80, h: 420, color: '#e85a4f', id: 'lvl1_boulder' },
      
      // Additional pistons and trap walls
      { x: 1700, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl1_extra_piston1' },
      { x: 2100, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl1_extra_piston2' },
      { x: 2500, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl1_extra_piston3' },
      { x: 2900, y: -380, w: 80, h: 400, color: '#e85a4f', id: 'lvl1_extra_piston4' },
      
      { x: 3300, y: -380, w: 100, h: 420, color: '#e85a4f', id: 'lvl1_falling_block' }
    ],
    spikes: [
      { x: 900, y: 275, size: 25, dir: 'up', id: 'lvl1_piston_spike' },
      { x: 1300, y: 10, size: 25, dir: 'down', id: 'lvl1_boulder_spike1' },
      { x: 1350, y: 10, size: 25, dir: 'down', id: 'lvl1_boulder_spike2' },
      
      // Extra piston spikes
      { x: 1700, y: 325, size: 25, dir: 'up', id: 'lvl1_extra_piston1_spike' },
      { x: 2100, y: 20, size: 25, dir: 'down', id: 'lvl1_extra_piston2_spike' },
      { x: 2500, y: 325, size: 25, dir: 'up', id: 'lvl1_extra_piston3_spike' },
      { x: 2900, y: 20, size: 25, dir: 'down', id: 'lvl1_extra_piston4_spike' },
      
      // Spikes at the end of the wind path in Level 1
      { x: 2400, y: 30, size: 25, dir: 'down' } // ceiling above the new Level 1 fan
    ],
    fans: [
      // Fan added to Level 1 to introduce wind challenge early!
      {
        x: 2400,
        y: 620,
        w: 50,
        h: 40,
        forceY: -0.15,
        rangeY: 400,
        active: true,
        isTroll: false,
        color: '#85b96f'
      }
    ],
    coins: [
      { x: 2000, y: 300, radius: 10, collected: false }
    ],
    trolls: [
      // Troll 1: The Falling Boulder (Trigger is placed closer for better timing)
      {
        id: 'lvl1_troll1',
        type: 'falling_block',
        bounds: { x: 1200, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "BOULDER ALERT!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_boulder');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      // Piston slam triggers (Placed close to pistons for perfect reaction timing!)
      {
        id: 'lvl1_extra1',
        type: 'piston_slam',
        bounds: { x: 1600, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Piston slamming!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_extra_piston1');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      {
        id: 'lvl1_extra2',
        type: 'piston_slam',
        bounds: { x: 2000, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Guillotine dropping!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_extra_piston2');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      {
        id: 'lvl1_extra3',
        type: 'piston_slam',
        bounds: { x: 2400, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Piston rising!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_extra_piston3');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      {
        id: 'lvl1_extra4',
        type: 'piston_slam',
        bounds: { x: 2800, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Ceiling trap!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_extra_piston4');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      // Troll 2: Fake Safe Area (Delayed Spikes)
      {
        id: 'lvl1_troll2',
        type: 'delayed_spikes',
        bounds: { x: 3100, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "SAFE ZONE... FEELING COMFORTABLE?",
        action: (level, game) => {
          setTimeout(() => {
            if (game.gameState === 'playing' && game.levels[game.currentLevelIndex] === level) {
              level.spikes.push(
                { x: 3150, y: 645, size: 25, dir: 'up', id: 'delayed_spike1' },
                { x: 3180, y: 645, size: 25, dir: 'up', id: 'delayed_spike2' }
              );
              game.audio.playTroll();
              game.showTrollMessage("PSYCH! DELAYED SPIKES!", true);
            }
          }, 1000);
        }
      },
      // Troll 3: Ceiling collapses
      {
        id: 'lvl1_troll3',
        type: 'ceiling_collapse',
        bounds: { x: 3200, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "WATCH THE CEILING!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl1_falling_block');
          if (wall) wall.targetY = 0;
        }
      },
      // Troll 4: Exit Portal Moves Away
      {
        id: 'lvl1_troll4',
        type: 'exit_moves',
        bounds: { x: 3550, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "STAGE CLEAR INC... WAIT!",
        action: (level, game) => {
          level.exitPoint.x = 3880;
          level.exitPoint.y = 200;
          level.walls.push(
            { x: 3820, y: 300, w: 40, h: 400, color: '#e85a4f', id: 'escape_barrier' }
          );
          level.spikes.push(
            { x: 3820, y: 275, size: 20, dir: 'up', id: 'escape_barrier_spike' }
          );
          game.audio.playTroll();
          game.showTrollMessage("LOL! TOO SLOW!", true);
        }
      }
    ]
  },

  // ==========================================================
  // LEVEL 2: Wind Shear Cave (Length: 5500px)
  // ==========================================================
  {
    id: 2,
    name: "2. Wind Shear Cave",
    width: 5500,
    height: 700,
    startPoint: { x: 100, y: 500 },
    exitPoint: { x: 5350, y: 200, radius: 25 },
    walls: [
      { x: 600, y: 400, w: 200, h: 300, color: '#d8c3a5' },
      { x: 1500, y: 0, w: 80, h: 400, color: '#d8c3a5' },
      
      // Pistons added for difficulty
      { x: 2300, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl2_extra_piston1' },
      { x: 3200, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl2_extra_piston2' },
      { x: 4100, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl2_extra_piston3' },
      
      { x: 2700, y: 350, w: 100, h: 350, color: '#d8c3a5', id: 'tunnel_gate' }
    ],
    spikes: [
      { x: 600, y: 375, size: 25, dir: 'up' },
      { x: 650, y: 375, size: 25, dir: 'up' },
      
      // Extra piston spikes
      { x: 2300, y: 325, size: 25, dir: 'up', id: 'lvl2_extra_piston1_spike' },
      { x: 3200, y: 20, size: 25, dir: 'down', id: 'lvl2_extra_piston2_spike' },
      { x: 4100, y: 325, size: 25, dir: 'up', id: 'lvl2_extra_piston3_spike' },
      
      // Spikes at the end of the wind paths to punish players (placed closer)
      { x: 1000, y: 30, size: 25, dir: 'down' }, // ceiling above Fan 1
      { x: 1300, y: 30, size: 25, dir: 'down' }  // ceiling above Fan 2
    ],
    fans: [
      // Fan 1: Small upward wind
      {
        x: 1000,
        y: 620,
        w: 50,
        h: 40,
        forceY: -0.15,
        rangeY: 450,
        active: true,
        isTroll: false,
        color: '#85b96f'
      },
      // Fan 2: Strong upward wind
      {
        x: 1300,
        y: 620,
        w: 50,
        h: 40,
        forceY: -0.28,
        rangeY: 500,
        active: true,
        isTroll: false,
        color: '#e98074'
      },
      // Fan 3: Overdrive Fan (Troll)
      {
        x: 1900,
        y: 620,
        w: 60,
        h: 40,
        forceY: -0.18,
        rangeY: 450,
        active: true,
        isTroll: false,
        color: '#eae7dc'
      }
    ],
    coins: [
      { x: 2200, y: 200, radius: 10, collected: false }
    ],
    trolls: [
      // Troll 1: Fan reverses to suck down, spikes appear below
      {
        id: 'lvl2_troll1',
        type: 'reverse_fan',
        bounds: { x: 1800, y: 0, w: 120, h: 700 },
        triggered: false,
        message: "Warning: Thermal Inversion!",
        action: (level, game) => {
          const fan = level.fans.find(f => f.x === 1900);
          if (fan) {
            fan.forceY = 0.55; // strong suction down!
            fan.color = '#e85a4f';
            fan.isTroll = true;
          }
          level.spikes.push(
            { x: 1900, y: 595, size: 20, dir: 'up', id: 'overdrive_spike1' },
            { x: 1920, y: 595, size: 20, dir: 'up', id: 'overdrive_spike2' }
          );
        }
      },
      // Level 2 Extra Piston Triggers (Timing tuned closer!)
      {
        id: 'lvl2_piston_trig1',
        type: 'piston_slam',
        bounds: { x: 2200, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Guillotine incoming!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl2_extra_piston1');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      {
        id: 'lvl2_piston_trig2',
        type: 'piston_slam',
        bounds: { x: 3100, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Ceiling crusher!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl2_extra_piston2');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      {
        id: 'lvl2_piston_trig3',
        type: 'piston_slam',
        bounds: { x: 4000, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Piston alert!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl2_extra_piston3');
          if (wall) game.triggerPiston(wall, 100);
        }
      },
      // Troll 2: Pushback fan triggers in narrow tunnel (Spikes placed at half length!)
      {
        id: 'lvl2_troll2',
        type: 'tunnel_pushback',
        bounds: { x: 3200, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "TUNNEL DRAFT INCOMING!",
        action: (level, game) => {
          // Spawn horizontal pushback fan
          level.fans.push({
            x: 3500,
            y: 200,
            w: 40,
            h: 150,
            forceX: -0.42,
            forceY: 0,
            rangeX: 800,
            active: true,
            isTroll: true,
            color: '#e85a4f'
          });
          // Spikes placed at half length (3120px) behind the player
          level.spikes.push(
            { x: 3120, y: 200, size: 25, dir: 'right', id: 'pushback_spike1' },
            { x: 3120, y: 250, size: 25, dir: 'right', id: 'pushback_spike2' }
          );
        }
      },
      // Troll 2.5: Ceiling falling spikes storm in Level 2!
      {
        id: 'lvl2_spike_storm',
        type: 'spike_storm',
        bounds: { x: 2400, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "CEILING CRACKS...",
        action: (level, game) => {
          game.showTrollMessage("CEILING SPIKE STORM! DODGE!", true);
          game.audio.playTroll();
          
          for (let i = 0; i < 12; i++) {
            setTimeout(() => {
              if (game.gameState === 'playing' && game.levels[game.currentLevelIndex] === level) {
                const startX = game.balloon.x + (Math.random() - 0.5) * 500;
                level.spikes.push({
                  x: startX,
                  y: 30,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: 5 + Math.random() * 4,
                  size: 20,
                  dir: 'down',
                  isFlying: true,
                  color: '#e85a4f',
                  id: 'lvl2_falling_spike_' + i + '_' + Date.now()
                });
              }
            }, i * 200);
          }
        }
      },
      // Troll 3: Safe gap closes
      {
        id: 'lvl2_troll3',
        type: 'safe_gap_close',
        bounds: { x: 4400, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "Safe rest spot... Or is it?",
        action: (level, game) => {
          setTimeout(() => {
            if (game.gameState === 'playing' && game.levels[game.currentLevelIndex] === level) {
              level.walls.push({
                x: 4500, y: 400, w: 100, h: 300, color: '#e85a4f', id: 'troll_gap_block'
              });
              level.spikes.push({
                x: 4500, y: 375, size: 25, dir: 'up', id: 'troll_gap_spike'
              });
              game.audio.playTroll();
              game.showTrollMessage("GAP CLOSED! RUN!", true);
            }
          }, 1200);
        }
      }
    ]
  },

  // ==========================================================
  // LEVEL 3: Hall of Deception (Length: 6500px)
  // ==========================================================
  {
    id: 3,
    name: "3. Hall of Deception",
    width: 6500,
    height: 700,
    startPoint: { x: 100, y: 350 },
    exitPoint: { x: 6300, y: 350, originalX: 6300, originalY: 350, radius: 25 },
    // Fake exit portal is permanent and deadly to touch! Real exit is placed further
    fakePortal: { x: 5500, y: 350, radius: 25 },
    walls: [
      { x: 600, y: 250, w: 400, h: 200, color: '#d8c3a5' },
      
      // Deception: Normal-looking walls that kill the balloon on touch
      { x: 1600, y: 0, w: 100, h: 300, color: '#d8c3a5', kills: true }, 
      { x: 1600, y: 550, w: 100, h: 150, color: '#d8c3a5', kills: true },

      // Extra active pistons for difficulty
      { x: 2300, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl3_extra_piston1' },
      { x: 3500, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl3_extra_piston2' },
      { x: 4400, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl3_extra_piston3' }
    ],
    spikes: [
      // Fake spikes block the gap [300, 550] (identical color to real ones in Level 3 render logic, but allow safe passing!)
      { x: 1600, y: 300, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk1' },
      { x: 1600, y: 325, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk2' },
      { x: 1600, y: 350, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk3' },
      { x: 1600, y: 375, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk4' },
      { x: 1600, y: 400, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk5' },
      { x: 1600, y: 425, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk6' },
      { x: 1600, y: 450, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk7' },
      { x: 1600, y: 475, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk8' },
      { x: 1600, y: 500, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk9' },
      { x: 1600, y: 525, size: 25, dir: 'down', isFake: true, id: 'fk_w_spk10' },

      // Fake spikes under the bridge (with one real spike nested)
      { x: 700, y: 220, size: 30, dir: 'up', isFake: true, id: 'fk_spk1' },
      { x: 730, y: 220, size: 30, dir: 'up', isFake: true, id: 'fk_spk2' },
      { x: 760, y: 220, size: 30, dir: 'up', isFake: true, id: 'fk_spk3' },
      { x: 790, y: 220, size: 30, dir: 'up', isFake: false, id: 'real_spk_troll' }, // Double Bait!

      // Spikes attached to pistons
      { x: 2300, y: 325, size: 25, dir: 'up', id: 'lvl3_extra_piston1_spike' },
      { x: 3200, y: 20, size: 25, dir: 'down', id: 'lvl3_extra_piston2_spike' },
      { x: 4400, y: 325, size: 25, dir: 'up', id: 'lvl3_extra_piston3_spike' }
    ],
    fans: [],
    coins: [
      { x: 2500, y: 450, radius: 10, collected: false }
    ],
    trolls: [
      // Troll 1: Bottom squeeze trap
      {
        id: 'lvl3_troll1',
        type: 'bottom_squeeze',
        bounds: { x: 650, y: 450, w: 200, h: 250 },
        triggered: false,
        message: "Bottom path is a trap!",
        action: (level, game) => {
          level.walls.push(
            { x: 560, y: 450, w: 40, h: 250, color: '#e85a4f', id: 'trap_wall_l' },
            { x: 880, y: 450, w: 40, h: 250, color: '#e85a4f', id: 'trap_wall_r' }
          );
          level.spikes.push(
            { x: 660, y: 645, size: 25, dir: 'up', id: 'trap_spk1' },
            { x: 700, y: 645, size: 25, dir: 'up', id: 'trap_spk2' }
          );
        }
      },
      // Level 3 Active Pistons (Timing tuned much closer!)
      {
        id: 'lvl3_piston_trig1',
        type: 'piston_slam',
        bounds: { x: 2200, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Watch the column!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl3_extra_piston1');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      {
        id: 'lvl3_piston_trig2',
        type: 'piston_slam',
        bounds: { x: 3400, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Watch the ceiling!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl3_extra_piston2');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      {
        id: 'lvl3_piston_trig3',
        type: 'piston_slam',
        bounds: { x: 4300, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Moving obstacle!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl3_extra_piston3');
          if (wall) game.triggerPiston(wall, 100);
        }
      },
      // Troll 2: False Checkpoint Message
      {
        id: 'lvl3_troll2',
        type: 'false_checkpoint',
        bounds: { x: 3000, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "CHECKPOINT SAVED!",
        action: (level, game) => {
          game.audio.playWin();
        }
      }
    ]
  },

  // ==========================================================
  // LEVEL 4: Panic Core & Gravity (Length: 7500px)
  // ==========================================================
  {
    id: 4,
    name: "4. Panic Core",
    width: 7500,
    height: 700,
    startPoint: { x: 100, y: 350 },
    exitPoint: { x: 7300, y: 350, radius: 25 },
    walls: [
      { x: 1200, y: 0, w: 80, h: 300, color: '#d8c3a5' },
      { x: 1200, y: 400, w: 80, h: 300, color: '#d8c3a5' },
      
      // Pistons added for panic layering
      { x: 2300, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl4_extra_piston1' },
      { x: 3400, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl4_extra_piston2' },
      { x: 4500, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl4_extra_piston3' },
      { x: 6200, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl4_extra_piston4' }
    ],
    spikes: [
      { x: 1200, y: 275, size: 25, dir: 'up' },
      { x: 1200, y: 400, size: 25, dir: 'down' },
      
      // Extra spikes
      { x: 2300, y: 325, size: 25, dir: 'up', id: 'lvl4_extra_piston1_spike' },
      { x: 3400, y: 20, size: 25, dir: 'down', id: 'lvl4_extra_piston2_spike' },
      { x: 4500, y: 325, size: 25, dir: 'up', id: 'lvl4_extra_piston3_spike' },
      { x: 6200, y: 20, size: 25, dir: 'down', id: 'lvl4_extra_piston4_spike' }
    ],
    fans: [],
    coins: [
      { x: 4200, y: 300, radius: 10, collected: false }
    ],
    trolls: [
      // Troll 1: Gravity flips up!
      {
        id: 'lvl4_troll1',
        type: 'gravity_flip_up',
        bounds: { x: 1600, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "GRAVITY INVERTED!",
        action: (level, game) => {
          game.physics.gravity = -0.08;
          game.physics.windStrength = -3.2;
          level.gravityLineColor = '#e85a4f';
        }
      },
      // Level 4 active pistons triggers (Timing tuned closer!)
      {
        id: 'lvl4_piston_trig1',
        type: 'piston_slam',
        bounds: { x: 2200, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Piston rising!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl4_extra_piston1');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      {
        id: 'lvl4_piston_trig2',
        type: 'piston_slam',
        bounds: { x: 3300, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Guillotine dropping!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl4_extra_piston2');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      // Troll 2: Gravity flips back, wind activates, ceiling drops
      {
        id: 'lvl4_troll2',
        type: 'gravity_flip_down',
        bounds: { x: 3000, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "GRAVITY NORMALIZED!",
        action: (level, game) => {
          game.physics.gravity = 0.08;
          game.physics.windStrength = 3.2;
          level.gravityLineColor = '#85b96f';

          // Spawn ceiling block
          level.walls.push({
            x: 3400, y: -400, w: 120, h: 420, targetY: 0, originalY: -400, returning: false, color: '#e85a4f', id: 'panic_block'
          });
          // Add wind zone pushing down (Spikes at bottom to kill player)
          level.fans.push({
            x: 3200, y: 50, w: 80, h: 40, forceY: 0.35, rangeY: 600, active: true, isTroll: true, color: '#e85a4f'
          });
          level.spikes.push(
            { x: 3200, y: 645, size: 25, dir: 'up', id: 'wind_trap_spk1' },
            { x: 3230, y: 645, size: 25, dir: 'up', id: 'wind_trap_spk2' }
          );
        }
      },
      // Troll 2.5: Ceiling falling spikes storm in Level 4!
      {
        id: 'lvl4_spike_storm',
        type: 'spike_storm',
        bounds: { x: 3600, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "STORM INCOMING!",
        action: (level, game) => {
          game.showTrollMessage("GRAVITY SPIKE SHOWER! WATCH OUT!", true);
          game.audio.playTroll();
          
          for (let i = 0; i < 15; i++) {
            setTimeout(() => {
              if (game.gameState === 'playing' && game.levels[game.currentLevelIndex] === level) {
                const startX = game.balloon.x + (Math.random() - 0.5) * 600;
                level.spikes.push({
                  x: startX,
                  y: 30,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: 5 + Math.random() * 4,
                  size: 20,
                  dir: 'down',
                  isFlying: true,
                  color: '#e85a4f',
                  id: 'lvl4_falling_spike_' + i + '_' + Date.now()
                });
              }
            }, i * 180);
          }
        }
      },
      {
        id: 'lvl4_piston_trig3',
        type: 'piston_slam',
        bounds: { x: 4400, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Active obstruction!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl4_extra_piston3');
          if (wall) game.triggerPiston(wall, 100);
        }
      },
      // Troll 3: Reverse controls for 5 seconds
      {
        id: 'lvl4_troll3',
        type: 'reverse_controls',
        bounds: { x: 5000, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "CONTROLS REVERSED! PANIC!",
        action: (level, game) => {
          game.invertedControls = true;
          setTimeout(() => {
            game.invertedControls = false;
            game.showTrollMessage("Controls restored... For now.");
          }, 5000);
        }
      },
      {
        id: 'lvl4_piston_trig4',
        type: 'piston_slam',
        bounds: { x: 6100, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Double threat!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl4_extra_piston4');
          if (wall) game.triggerPiston(wall, 0);
        }
      }
    ]
  },

  // ==========================================================
  // LEVEL 5: The Final Gauntlet (Length: 10000px)
  // ==========================================================
  {
    id: 5,
    name: "5. The Final Gauntlet",
    width: 10000,
    height: 700,
    startPoint: { x: 100, y: 350 },
    exitPoint: { x: 9900, y: 350, originalX: 9900, originalY: 350, radius: 25 },
    walls: [
      { x: 500, y: 200, w: 80, h: 500, color: '#d8c3a5' },
      
      // Wind maze corridors
      { x: 1000, y: 0, w: 800, h: 150, color: '#d8c3a5' },
      { x: 1000, y: 550, w: 800, h: 150, color: '#d8c3a5' },
      
      // Corridors & Pistons added to final level
      { x: 2400, y: -400, w: 100, h: 420, color: '#e85a4f', id: 'corridor_crusher' },
      { x: 3000, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl5_extra_piston1' },
      { x: 4200, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl5_extra_piston2' },
      { x: 5800, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl5_extra_piston3' },
      { x: 7000, y: -380, w: 80, h: 400, color: '#d8c3a5', id: 'lvl5_extra_piston4' },
      { x: 8000, y: 350, w: 80, h: 400, color: '#d8c3a5', id: 'lvl5_extra_piston5' }
    ],
    spikes: [
      { x: 500, y: 175, size: 25, dir: 'up' },
      
      // Extra piston spikes
      { x: 3000, y: 325, size: 25, dir: 'up', id: 'lvl5_extra_piston1_spike' },
      { x: 4200, y: 20, size: 25, dir: 'down', id: 'lvl5_extra_piston2_spike' },
      { x: 5800, y: 325, size: 25, dir: 'up', id: 'lvl5_extra_piston3_spike' },
      { x: 7000, y: 20, size: 25, dir: 'down', id: 'lvl5_extra_piston4_spike' },
      { x: 8000, y: 325, size: 25, dir: 'up', id: 'lvl5_extra_piston5_spike' },
      
      // Floor spikes directly beneath Fan 1 in Level 5 to prevent player from getting stuck!
      { x: 1200, y: 525, size: 25, dir: 'up' },
      { x: 1230, y: 525, size: 25, dir: 'up' }
    ],
    fans: [
      // Fan 1: Wind Maze crosswinds (spills downwards, floor spikes added above to prevent trap lock)
      {
        x: 1200,
        y: 150,
        w: 60,
        h: 40,
        forceY: 0.15,
        rangeY: 400,
        active: true,
        isTroll: false,
        color: '#85b96f'
      }
    ],
    coins: [
      { x: 1500, y: 250, radius: 10, collected: false },
      { x: 4500, y: 300, radius: 10, collected: false },
      { x: 7500, y: 450, radius: 10, collected: false }
    ],
    trolls: [
      // Troll 1: Crusher corridor triggers
      {
        id: 'lvl5_troll1',
        type: 'crusher_corridor',
        bounds: { x: 2200, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "CRUSHER INBOUND!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'corridor_crusher');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      // Level 5 Active Piston triggers (Timing tuned closer!)
      {
        id: 'lvl5_piston_trig1',
        type: 'piston_slam',
        bounds: { x: 2900, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Basics block!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl5_extra_piston1');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      // Troll 2: Gravity room flips upside down
      {
        id: 'lvl5_troll2',
        type: 'gravity_room',
        bounds: { x: 3200, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "GRAVITY REVERSED!",
        action: (level, game) => {
          game.physics.gravity = -0.08;
          game.physics.windStrength = -3.2;
          level.gravityLineColor = '#e85a4f';
        }
      },
      {
        id: 'lvl5_piston_trig2',
        type: 'piston_slam',
        bounds: { x: 4100, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Active threat!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl5_extra_piston2');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      // Troll 3: Fake Exit #1
      {
        id: 'lvl5_troll3',
        type: 'fake_exit_1',
        bounds: { x: 4000, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "Is this the exit?",
        action: (level, game) => {
          level.fakePortal = { x: 4300, y: 250, radius: 25 };
          setTimeout(() => {
            if (game.gameState === 'playing') {
              level.fakePortal = null;
              game.audio.playTroll();
              game.showTrollMessage("NOT EVEN CLOSE!", true);
            }
          }, 1500);
        }
      },
      // Troll 4: Randomized Trap Selector (Spawns floor spikes to prevent getting stuck under downward wind!)
      {
        id: 'lvl5_random_trap',
        type: 'random_trap',
        bounds: { x: 5000, y: 0, w: 200, h: 700 },
        triggered: false,
        message: "PREPARE FOR CHAOS!",
        action: (level, game) => {
          const choice = Math.floor(Math.random() * 4);
          if (choice === 0) {
            game.showTrollMessage("RANDOM CRUSHER DROPPED!", true);
            level.walls.push({
              x: 5400, y: -450, w: 120, h: 480, targetY: 0, originalY: -450, returning: false, color: '#e85a4f', id: 'rand_crush'
            });
          } else if (choice === 1) {
            game.showTrollMessage("DOWNWARD FORCE ON!", true);
            level.fans.push({
              x: 5300, y: 50, w: 100, h: 40, forceY: 0.45, rangeY: 600, active: true, isTroll: true, color: '#e85a4f'
            });
            // Spawn spikes beneath it so player gets killed instead of stuck!
            level.spikes.push(
              { x: 5300, y: 645, size: 25, dir: 'up', id: 'rand_wind_spk1' },
              { x: 5330, y: 645, size: 25, dir: 'up', id: 'rand_wind_spk2' }
            );
          } else if (choice === 2) {
            game.showTrollMessage("SPIKE BARRAGE!", true);
            level.spikes.push(
              { x: 5400, y: 645, size: 25, dir: 'up', id: 'rand_spk1' },
              { x: 5430, y: 645, size: 25, dir: 'up', id: 'rand_spk2' }
            );
          } else {
            game.showTrollMessage("CONTROLS FLIPPED!", true);
            game.invertedControls = true;
            setTimeout(() => {
              game.invertedControls = false;
            }, 5000);
          }
        }
      },
      {
        id: 'lvl5_piston_trig3',
        type: 'piston_slam',
        bounds: { x: 5700, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Piston rising!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl5_extra_piston3');
          if (wall) game.triggerPiston(wall, 150);
        }
      },
      // Troll 5: Vertical Tunnel Pause Trap
      {
        id: 'lvl5_pause_trap',
        type: 'pause_trap_activate',
        bounds: { x: 6800, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "AUTO-PAUSE ACTIVE! JK.",
        action: (level, game) => {
          game.pauseTrapActive = true;
        }
      },
      {
        id: 'lvl5_piston_trig4',
        type: 'piston_slam',
        bounds: { x: 6920, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Ceiling trap!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl5_extra_piston4');
          if (wall) game.triggerPiston(wall, 0);
        }
      },
      {
        id: 'lvl5_piston_trig5',
        type: 'piston_slam',
        bounds: { x: 7920, y: 0, w: 80, h: 700 },
        triggered: false,
        message: "Tower extends!",
        action: (level, game) => {
          const wall = level.walls.find(w => w.id === 'lvl5_extra_piston5');
          if (wall) game.triggerPiston(wall, 100);
        }
      },
      // Troll 6: Fan Gauntlet pushes backward (with spikes to catch players)
      {
        id: 'lvl5_fan_gauntlet',
        type: 'fan_gauntlet',
        bounds: { x: 7800, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "CROSSWINDS INCOMING!",
        action: (level, game) => {
          level.fans.push({
            x: 8300, y: 300, w: 40, h: 120, forceX: -0.4, forceY: 0, rangeX: 600, active: true, isTroll: true, color: '#e85a4f'
          });
          level.spikes.push(
            { x: 7600, y: 300, size: 25, dir: 'right', id: 'final_gauntlet_spk1' },
            { x: 7600, y: 350, size: 25, dir: 'right', id: 'final_gauntlet_spk2' }
          );
        }
      },
      // Troll 6.5: Ceiling falling spikes storm in Level 5!
      {
        id: 'lvl5_spike_storm',
        type: 'spike_storm',
        bounds: { x: 8400, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "SPIKE STORM!",
        action: (level, game) => {
          game.showTrollMessage("CEILING COLLAPSE SHOWER!", true);
          game.audio.playTroll();
          
          for (let i = 0; i < 15; i++) {
            setTimeout(() => {
              if (game.gameState === 'playing' && game.levels[game.currentLevelIndex] === level) {
                const startX = game.balloon.x + (Math.random() - 0.5) * 550;
                level.spikes.push({
                  x: startX,
                  y: 30,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: 5 + Math.random() * 4,
                  size: 20,
                  dir: 'down',
                  isFlying: true,
                  color: '#e85a4f',
                  id: 'lvl5_falling_spike_' + i + '_' + Date.now()
                });
              }
            }, i * 180);
          }
        }
      },
      // Troll 7: Fake Death (Resurrects balloon 2 seconds later)
      {
        id: 'lvl5_fake_death',
        type: 'fake_death',
        bounds: { x: 8800, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "STAGE CLEAR!",
        action: (level, game) => {
          game.popBalloon(true); // Trigger fake death!
        }
      },
      // Troll 8: Final fleeing exit portal
      {
        id: 'lvl5_exit_flee',
        type: 'final_portal_flee',
        bounds: { x: 9700, y: 0, w: 100, h: 700 },
        triggered: false,
        message: "TOUCH THE EXIT!",
        action: (level, game) => {
          level.exitPoint.x = 9880;
          level.exitPoint.y = 150;
          level.walls.push({
            x: 9800, y: 250, w: 40, h: 450, color: '#e85a4f', id: 'final_trap_gate'
          });
          game.audio.playTroll();
          game.showTrollMessage("LOL! THE REAL EXIT IS HIGHER!", true);
        }
      }
    ]
  }
];

if (typeof module !== 'undefined') {
  module.exports = LEVELS;
}
