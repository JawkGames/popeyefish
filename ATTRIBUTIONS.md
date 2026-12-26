# Popeye Fish

## Art and code

- JawkGames character materials supplied for this project. Harbor assets/src/poses.png provides the fishing poses, helm.png and crew.png are visual references. River assets/src/hero.png (identical to Harbor hero.png) is flex.png. Comic reference E. C. Segar, Thimble Theatre, 1929.
- Harbor coast.png provides the shoreline. Original captain.png and fish.png sheets created with OpenAI image generation. tools/sprites.mjs draws fishing gear, backgrounds, icon, typography, cover and composite sheets. js/view.js animates the layers.
- Android, advertising, localization, save and audio utilities adapted from JawkGames/popeyeharbor and popeyeriver.
- Phaser 4.3.0, Phaser Studio, MIT. See lib/LICENSE.md.
- Lilita One, Juan Montoreano, SIL Open Font License 1.1. See lib/Lilita-OFL.txt.

## Audio

All Ogg Vorbis. Source library [Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit), CC0 1.0, via JawkGames/popeyeharbor assets/sounds and its ATTRIBUTIONS.md. The music is the existing JawkGames loop from that project.

| File | Event | Source and edits |
| --- | --- | --- |
| click.ogg | UI | interface/click-button-medium |
| cast.ogg | Cast | Harbor whistle, shortened and faded, from notifications/notification-failure-fall |
| pop.ogg | Plop and bonus count | pops/pop-large-bubble |
| shot.ogg | Hook | pop at 2.2× |
| reel.ogg | Reel | repeated click |
| land.ogg | Landed fish | pitched pop with echo |
| crash.ogg | Shark | impacts/impact-medium-firm and pop, slowed with echo |
| sting.ogg | Jellyfish | Harbor boom (accelerated crash), pitched and echoed |
| pickup.ogg | Spinach | notifications/notification-success-sparkle |
| clear.ogg | Win | notifications/notification-success-fanfare |
| die.ogg | Loss | notifications/notification-failure-fall |
| tide.ogg | Music | Harbor 32-second percussion loop using pop, click, shot and pickup samples |
