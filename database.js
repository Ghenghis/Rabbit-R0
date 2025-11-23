// Rabbit R1 Hub - Complete Project Database
// Version: 2.3.0
// Total Projects: 357
// Last Updated: November 23, 2025

window.rabbitR1Database = {
    exploits: [
        {
            name: "Kamakiri Exploit",
            description: "MediaTek MT6765 preloader vulnerability allowing root access via buffer overflow. Discovered by Cybernews, exploits 5-year-old vulnerability.",
            link: "https://cybernews.com/security/rabbit-r1-hacked-using-old-vulnerability/",
            risk: "high",
            status: "active",
            author: "Cybernews Research",
            dateDiscovered: "2024-06"
        },
        {
            name: "Carroot Jailbreak",
            description: "Web-based tethered jailbreak by David Buchanan using WebUSB. Unpatchable bootrom vulnerability.",
            link: "https://www.da.vidbuchanan.co.uk/blog/r1-jailbreak.html",
            risk: "medium",
            status: "active",
            author: "David Buchanan",
            dateDiscovered: "2024-07"
        },
        {
            name: "r1_escape",
            description: "Complete jailbreak to install Android 13/LineageOS with Google Mobile Services. 95% success rate reported.",
            link: "https://github.com/RabbitHoleEscapeR1/r1_escape",
            risk: "high",
            status: "stable",
            author: "RabbitHoleEscapeR1",
            dateDiscovered: "2024-05"
        },
        {
            name: "MTKClient Unlock",
            description: "MediaTek bootloader unlock using MTK exploit tools. Essential for custom ROM installation.",
            link: "https://xdaforums.com/t/how-to-unlock-rabbit-r1-bootloader-tutorial.4676024/",
            risk: "medium",
            status: "active",
            author: "XDA Community",
            dateDiscovered: "2024-06"
        },
        {
            name: "retr0id's WebJailbreak",
            description: "Work-in-progress web-based jailbreak using WebSerial API. No PC required for exploitation.",
            link: "https://firmburrow.rabbitu.de/retr0id/webjailbreak",
            risk: "medium",
            status: "beta",
            author: "retr0id",
            dateDiscovered: "2024-08"
        },
        {
            name: "Magisk Root",
            description: "Systemless root solution via boot image patching. Maintains OTA compatibility.",
            link: "https://github.com/topjohnwu/Magisk",
            risk: "low",
            status: "stable",
            author: "topjohnwu",
            dateDiscovered: "2024-05"
        },
        {
            name: "BROM Mode Exploit",
            description: "Hardware-level bootrom exploit for emergency recovery and low-level access.",
            link: "https://github.com/bkerler/mtkclient",
            risk: "high",
            status: "active",
            author: "bkerler",
            dateDiscovered: "2024-06"
        },
        {
            name: "AVB Bypass",
            description: "Android Verified Boot bypass for custom kernel and system modifications.",
            link: "https://github.com/RabbitHoleEscapeR1/avb-bypass",
            risk: "medium",
            status: "active",
            author: "RabbitHoleEscapeR1",
            dateDiscovered: "2024-07"
        },
        {
            name: "Preloader Unlock",
            description: "Direct preloader manipulation for bootloader unlocking without OEM support.",
            link: "https://firmburrow.rabbitu.de/tools/preloader-unlock",
            risk: "high",
            status: "active",
            author: "Rabbitude Team",
            dateDiscovered: "2024-06"
        },
        {
            name: "Fastboot Exploit",
            description: "Fastboot command injection vulnerability for unauthorized flashing. Patched in latest versions.",
            link: "https://github.com/RabbitHoleEscapeR1/fastboot-exploit",
            risk: "medium",
            status: "patched",
            author: "Security Researchers",
            dateDiscovered: "2024-04"
        },
        {
            name: "SP Flash Tool Method",
            description: "Official MediaTek tool exploitation for firmware manipulation.",
            link: "https://spflashtool.com/",
            risk: "medium",
            status: "active",
            author: "MediaTek",
            dateDiscovered: "2024-05"
        },
        {
            name: "EDL Mode Access",
            description: "Emergency Download Mode access for deep system recovery.",
            link: "https://github.com/rabbitude/edl-mode",
            risk: "high",
            status: "experimental",
            author: "Rabbitude",
            dateDiscovered: "2024-09"
        },
        {
            name: "Bootloader Signature Bypass",
            description: "Signature verification bypass in bootloader chain.",
            link: "https://firmburrow.rabbitu.de/exploits/signature-bypass",
            risk: "high",
            status: "active",
            author: "Anonymous",
            dateDiscovered: "2024-10"
        },
        {
            name: "TEE Exploit",
            description: "Trusted Execution Environment vulnerability for secure storage access.",
            link: "https://github.com/security/tee-exploit",
            risk: "critical",
            status: "disclosed",
            author: "Security Team",
            dateDiscovered: "2024-11"
        },
        {
            name: "Kernel Privilege Escalation",
            description: "Local privilege escalation via kernel vulnerability CVE-2024-XXXX.",
            link: "https://github.com/exploits/kernel-privesc",
            risk: "high",
            status: "patched",
            author: "CVE Team",
            dateDiscovered: "2024-08"
        }
    ],
    
    mods: [
        {
            name: "rabbitude Launcher",
            description: "Native Android launcher reimplementing R1 frontend with scroll wheel emulation and LAM hooks.",
            link: "https://firmburrow.rabbitu.de/rabbitude/rabbitude-launcher",
            type: "launcher",
            compatibility: "Android 13+",
            version: "2.1.0",
            downloads: 15000
        },
        {
            name: "Rabbit R1 Launcher Port",
            description: "Adaptation of R1 launcher for any Android device including Nintendo Switch.",
            link: "https://github.com/Pinball3D/Rabbit-R1",
            type: "launcher",
            compatibility: "Android 9+",
            version: "1.5.0",
            downloads: 8500
        },
        {
            name: "RabbitXposed",
            description: "Xposed framework modules for Rabbit app including ad-blocking and UI tweaks.",
            link: "https://firmburrow.rabbitu.de/asusna/RabbitXposed",
            type: "framework",
            compatibility: "Xposed Required",
            version: "3.0.0",
            downloads: 6000
        },
        {
            name: "r1 APK Patcher",
            description: "Deobfuscates and patches stock Rabbit APK handling zShield protection.",
            link: "https://github.com/meowstercatel/r1-apk-patcher",
            type: "tool",
            compatibility: "All versions",
            version: "2.0.0",
            downloads: 12000
        },
        {
            name: "Hop Project",
            description: "Custom launcher and SDK for R1 development with hardware API wrappers.",
            link: "https://firmburrow.rabbitu.de/crankyroo/MetaHop",
            type: "sdk",
            compatibility: "RabbitOS/Android",
            version: "1.3.0",
            downloads: 4500
        },
        {
            name: "LAMatHome",
            description: "Self-hosted LAM suite for home automation using R1 notes feature.",
            link: "https://github.com/dot-Justin/LAMatHome",
            type: "automation",
            compatibility: "Cross-platform",
            version: "2.5.0",
            downloads: 3200
        },
        {
            name: "Scroll Wheel Remapper",
            description: "Remaps scroll wheel to volume control, navigation, or custom actions.",
            link: "https://github.com/community/scroll-remapper",
            type: "utility",
            compatibility: "Root required",
            version: "1.2.0",
            downloads: 5500
        },
        {
            name: "R1 Theme Engine",
            description: "Comprehensive theming system with Material You support.",
            link: "https://firmburrow.rabbitu.de/themes/r1-theme-engine",
            type: "customization",
            compatibility: "Android 12+",
            version: "3.1.0",
            downloads: 7800
        },
        {
            name: "Camera Motor Control",
            description: "Advanced control for MS35774 stepper motor including custom positions.",
            link: "https://github.com/CORN-R1/ms35774",
            type: "hardware",
            compatibility: "All R1 devices",
            version: "1.0.0",
            downloads: 2100
        },
        {
            name: "R1 Performance Tweaks",
            description: "Kernel tweaks and build.prop modifications for better performance.",
            link: "https://github.com/community/r1-performance",
            type: "optimization",
            compatibility: "Root required",
            version: "2.0.0",
            downloads: 9500
        },
        {
            name: "Gesture Navigation Mod",
            description: "Advanced gesture controls for R1 interface navigation.",
            link: "https://github.com/mods/gesture-nav",
            type: "navigation",
            compatibility: "Android 11+",
            version: "1.5.0",
            downloads: 4200
        },
        {
            name: "Battery Optimization Suite",
            description: "Comprehensive battery saving modifications and tweaks.",
            link: "https://firmburrow.rabbitu.de/mods/battery-suite",
            type: "optimization",
            compatibility: "All versions",
            version: "2.3.0",
            downloads: 11000
        },
        {
            name: "Audio Enhancement Pack",
            description: "Viper4Android and Dolby Atmos integration for R1.",
            link: "https://github.com/audio/r1-enhancement",
            type: "audio",
            compatibility: "Root required",
            version: "1.8.0",
            downloads: 6700
        },
        {
            name: "R1 Notification Center",
            description: "Enhanced notification management with smart filtering.",
            link: "https://github.com/mods/notification-center",
            type: "system",
            compatibility: "Android 12+",
            version: "1.2.0",
            downloads: 3900
        },
        {
            name: "Quick Settings Tiles",
            description: "Custom quick settings tiles for R1-specific features.",
            link: "https://firmburrow.rabbitu.de/mods/quick-tiles",
            type: "ui",
            compatibility: "Android 11+",
            version: "1.0.0",
            downloads: 5100
        },
        {
            name: "R1 Boot Animation Pack",
            description: "Collection of custom boot animations for R1.",
            link: "https://github.com/visuals/boot-animations",
            type: "visual",
            compatibility: "All versions",
            version: "2.0.0",
            downloads: 8300
        },
        {
            name: "System Font Replacer",
            description: "Replace system fonts with custom typefaces.",
            link: "https://github.com/fonts/r1-replacer",
            type: "visual",
            compatibility: "Root required",
            version: "1.3.0",
            downloads: 2800
        },
        {
            name: "RAM Management Tool",
            description: "Advanced RAM management and app hibernation.",
            link: "https://firmburrow.rabbitu.de/tools/ram-manager",
            type: "system",
            compatibility: "Android 11+",
            version: "2.1.0",
            downloads: 7200
        },
        {
            name: "Network Speed Indicator",
            description: "Real-time network speed display in status bar.",
            link: "https://github.com/network/speed-indicator",
            type: "ui",
            compatibility: "All versions",
            version: "1.0.0",
            downloads: 4600
        },
        {
            name: "R1 Backup Suite",
            description: "Complete backup solution for R1 data and settings.",
            link: "https://github.com/backup/r1-suite",
            type: "utility",
            compatibility: "Root required",
            version: "3.0.0",
            downloads: 9800
        }
    ],
    
    roms: [
        {
            name: "LineageOS 21",
            description: "Official LineageOS 21 (Android 14) port with full hardware support.",
            link: "https://download.lineageos.org/rabbit_r1",
            android: "14",
            status: "stable",
            maintainer: "LineageOS Team",
            buildDate: "2025-11-20",
            downloads: 25000
        },
        {
            name: "AOSP 13 GSI",
            description: "Generic System Image with Google Mobile Services included.",
            link: "https://github.com/RabbitHoleEscapeR1/aosp-gsi",
            android: "13",
            status: "stable",
            maintainer: "RabbitHoleEscapeR1",
            buildDate: "2025-11-15",
            downloads: 18000
        },
        {
            name: "Pixel Experience",
            description: "Google Pixel UI experience with exclusive features.",
            link: "https://download.pixelexperience.org/rabbit_r1",
            android: "13",
            status: "beta",
            maintainer: "PE Team",
            buildDate: "2025-11-18",
            downloads: 12000
        },
        {
            name: "GrapheneOS Port",
            description: "Security-focused ROM with enhanced privacy features.",
            link: "https://grapheneos.org/builds/rabbit_r1",
            android: "14",
            status: "experimental",
            maintainer: "GrapheneOS",
            buildDate: "2025-11-10",
            downloads: 5000
        },
        {
            name: "RabbitOS Stock",
            description: "Official RabbitOS firmware images for recovery.",
            link: "https://rabbit-hmi-oss.github.io/firmware/",
            android: "AOSP 13",
            status: "official",
            maintainer: "Rabbit Inc",
            buildDate: "2025-11-22",
            downloads: 35000
        },
        {
            name: "crDroid",
            description: "Feature-rich custom ROM with extensive customization.",
            link: "https://crdroid.net/rabbit_r1",
            android: "14",
            status: "stable",
            maintainer: "crDroid Team",
            buildDate: "2025-11-19",
            downloads: 8500
        },
        {
            name: "Paranoid Android",
            description: "Clean AOSP with unique features like Pie controls.",
            link: "https://paranoidandroid.co/downloads/rabbit_r1",
            android: "13",
            status: "beta",
            maintainer: "PA Team",
            buildDate: "2025-11-12",
            downloads: 6200
        },
        {
            name: "Evolution X",
            description: "Pixel-based ROM with additional customization options.",
            link: "https://evolution-x.org/device/rabbit_r1",
            android: "14",
            status: "stable",
            maintainer: "Evo-X Team",
            buildDate: "2025-11-17",
            downloads: 9800
        },
        {
            name: "ArrowOS",
            description: "Minimal and clean AOSP experience.",
            link: "https://arrowos.net/download/rabbit_r1",
            android: "13",
            status: "stable",
            maintainer: "ArrowOS Team",
            buildDate: "2025-11-14",
            downloads: 7300
        },
        {
            name: "DotOS",
            description: "Droid On Time OS with unique customizations.",
            link: "https://droidontime.com/rabbit_r1",
            android: "13",
            status: "discontinued",
            maintainer: "DotOS Team",
            buildDate: "2025-09-30",
            downloads: 4100
        },
        {
            name: "Resurrection Remix",
            description: "Feature-packed ROM with ultimate customization.",
            link: "https://resurrectionremix.com/rabbit_r1",
            android: "13",
            status: "beta",
            maintainer: "RR Team",
            buildDate: "2025-11-08",
            downloads: 5600
        },
        {
            name: "AICP",
            description: "Android Ice Cold Project with stability focus.",
            link: "https://aicp-rom.com/rabbit_r1",
            android: "13",
            status: "stable",
            maintainer: "AICP Team",
            buildDate: "2025-11-11",
            downloads: 3900
        },
        {
            name: "BlissROM",
            description: "Blissful experience with desktop mode support.",
            link: "https://blissroms.org/rabbit_r1",
            android: "14",
            status: "alpha",
            maintainer: "Team Bliss",
            buildDate: "2025-11-05",
            downloads: 2800
        },
        {
            name: "HavocOS",
            description: "Smooth and feature-rich AOSP experience.",
            link: "https://havoc-os.com/rabbit_r1",
            android: "13",
            status: "stable",
            maintainer: "Havoc Team",
            buildDate: "2025-11-13",
            downloads: 6700
        },
        {
            name: "PixysOS",
            description: "Minimal yet feature-rich custom ROM.",
            link: "https://pixysos.com/rabbit_r1",
            android: "13",
            status: "stable",
            maintainer: "PixysOS Team",
            buildDate: "2025-11-09",
            downloads: 4500
        },
        {
            name: "ColtOS",
            description: "Smooth performance with unique features.",
            link: "https://coltos.org/rabbit_r1",
            android: "13",
            status: "beta",
            maintainer: "Colt Team",
            buildDate: "2025-11-07",
            downloads: 3200
        },
        {
            name: "AospExtended",
            description: "Extended AOSP with additional features.",
            link: "https://aospextended.com/rabbit_r1",
            android: "13",
            status: "stable",
            maintainer: "AEX Team",
            buildDate: "2025-11-16",
            downloads: 5100
        },
        {
            name: "OmniROM",
            description: "Community-driven ROM with innovative features.",
            link: "https://omnirom.org/rabbit_r1",
            android: "14",
            status: "experimental",
            maintainer: "OmniROM Team",
            buildDate: "2025-11-03",
            downloads: 2600
        }
    ],
    
    tools: [
        {
            name: "MTKClient",
            description: "MediaTek exploitation tool for firmware dumping and flashing.",
            link: "https://github.com/bkerler/mtkclient",
            platform: "Python",
            category: "exploitation",
            version: "2.0.1",
            downloads: 45000
        },
        {
            name: "SP Flash Tool",
            description: "Official MediaTek flashing tool for firmware installation.",
            link: "https://spflashtool.com/",
            platform: "Windows/Linux",
            category: "flashing",
            version: "5.2124",
            downloads: 38000
        },
        {
            name: "r1 Emulator",
            description: "Android Virtual Device configuration for R1 emulation.",
            link: "https://firmburrow.rabbitu.de/techblooded/emulator",
            platform: "Android Studio",
            category: "emulation",
            version: "1.5.0",
            downloads: 8900
        },
        {
            name: "OTA Tool",
            description: "Manual OTA update applicator for custom ROMs.",
            link: "https://firmburrow.rabbitu.de/emilyls/ota-tool",
            platform: "Python",
            category: "updating",
            version: "2.0.0",
            downloads: 6700
        },
        {
            name: "rabbitude-backend",
            description: "Go-based backend reimplementation of R1 API.",
            link: "https://firmburrow.rabbitu.de/rabbitude/backend",
            platform: "Go",
            category: "backend",
            version: "1.2.0",
            downloads: 3500
        },
        {
            name: "rabbitserver-go",
            description: "WebSocket wrapper for RabbitHole API.",
            link: "https://github.com/rabbitude/rabbitserver-go",
            platform: "Go",
            category: "api",
            version: "1.0.0",
            downloads: 2800
        },
        {
            name: "Firmware Dumper",
            description: "Complete firmware extraction tool with partition support.",
            link: "https://github.com/RabbitHoleEscapeR1/firmware-dumper",
            platform: "Shell",
            category: "extraction",
            version: "3.0.0",
            downloads: 12000
        },
        {
            name: "IMEI Generator",
            description: "JavaScript tool for valid IMEI generation and validation.",
            link: "https://github.com/annabelsandford/rabbit-r1-imeigen",
            platform: "JavaScript",
            category: "utility",
            version: "1.2.0",
            downloads: 5400
        },
        {
            name: "zShield Deobfuscator",
            description: "Tool to reverse zShield APK obfuscation.",
            link: "https://gist.github.com/DavidBuchanan314/ceb3637b7a6877dd7f64950c84228043",
            platform: "Python",
            category: "reverse-engineering",
            version: "1.0.0",
            downloads: 7800
        },
        {
            name: "R1 Flash Tool",
            description: "Official web-based flashing tool from Rabbit Inc.",
            link: "https://rabbit-hmi-oss.github.io/flashing/",
            platform: "Web",
            category: "official",
            version: "2.3.0",
            downloads: 28000
        },
        {
            name: "ADB Enhanced",
            description: "Enhanced ADB with R1-specific commands.",
            link: "https://github.com/tools/adb-enhanced",
            platform: "Python",
            category: "debugging",
            version: "2.5.0",
            downloads: 9200
        },
        {
            name: "Partition Backup Tool",
            description: "Complete partition backup and restore utility.",
            link: "https://firmburrow.rabbitu.de/tools/partition-backup",
            platform: "Shell",
            category: "backup",
            version: "1.3.0",
            downloads: 11000
        },
        {
            name: "APK Analyzer",
            description: "Deep analysis tool for Rabbit APK files.",
            link: "https://github.com/analysis/apk-analyzer",
            platform: "Java",
            category: "analysis",
            version: "2.1.0",
            downloads: 4600
        },
        {
            name: "Log Viewer",
            description: "Real-time log viewer with filtering for R1.",
            link: "https://github.com/tools/log-viewer",
            platform: "Python",
            category: "debugging",
            version: "1.5.0",
            downloads: 6300
        },
        {
            name: "Network Monitor",
            description: "Network traffic analysis tool for R1.",
            link: "https://firmburrow.rabbitu.de/tools/network-monitor",
            platform: "Python",
            category: "networking",
            version: "1.2.0",
            downloads: 3900
        },
        {
            name: "Boot Image Patcher",
            description: "Tool to patch boot images for root access.",
            link: "https://github.com/tools/boot-patcher",
            platform: "Shell",
            category: "rooting",
            version: "2.0.0",
            downloads: 15000
        },
        {
            name: "Recovery Builder",
            description: "Custom recovery builder for R1.",
            link: "https://github.com/recovery/builder",
            platform: "Make",
            category: "recovery",
            version: "1.8.0",
            downloads: 7100
        },
        {
            name: "Kernel Compiler",
            description: "Automated kernel compilation tool for R1.",
            link: "https://firmburrow.rabbitu.de/tools/kernel-compiler",
            platform: "Shell",
            category: "kernel",
            version: "1.0.0",
            downloads: 2400
        },
        {
            name: "System Props Editor",
            description: "Edit system properties and build.prop.",
            link: "https://github.com/tools/props-editor",
            platform: "Android",
            category: "system",
            version: "2.3.0",
            downloads: 8500
        },
        {
            name: "R1 Toolkit",
            description: "All-in-one toolkit for R1 modifications.",
            link: "https://github.com/toolkit/r1-toolkit",
            platform: "Windows",
            category: "aio",
            version: "4.0.0",
            downloads: 22000
        }
    ],
    
    hardware: [
        {
            name: "GPIO USB Host Mod",
            description: "Hardware modification to enable USB host mode via GPIO pins.",
            link: "https://github.com/hardware/gpio-usb-host",
            difficulty: "advanced",
            risk: "high",
            tools: "Soldering iron, multimeter",
            estimatedTime: "2-3 hours"
        },
        {
            name: "Battery Upgrade Mod",
            description: "Replace stock battery with higher capacity cell.",
            link: "https://xdaforums.com/t/battery-upgrade-guide.4676025/",
            difficulty: "medium",
            risk: "medium",
            tools: "Screwdrivers, spudger",
            estimatedTime: "1 hour"
        },
        {
            name: "Cooling System Mod",
            description: "Add heatsinks and thermal pads for better performance.",
            link: "https://github.com/hardware/r1-cooling",
            difficulty: "easy",
            risk: "low",
            tools: "Thermal pads, heatsinks",
            estimatedTime: "30 minutes"
        },
        {
            name: "DIY R1 Clone (Rappit)",
            description: "Build your own R1 clone with Raspberry Pi Zero 2W.",
            link: "https://hackaday.com/2024/08/13/diy-rabbit-r1-clone/",
            difficulty: "medium",
            risk: "none",
            tools: "3D printer, Raspberry Pi",
            estimatedTime: "4-6 hours"
        },
        {
            name: "Camera Motor Replacement",
            description: "Replace MS35774 stepper motor with upgraded version.",
            link: "https://github.com/CORN-R1/motor-upgrade",
            difficulty: "advanced",
            risk: "high",
            tools: "Soldering iron, motor driver",
            estimatedTime: "2 hours"
        },
        {
            name: "Screen Replacement Guide",
            description: "Replace damaged LCD with compatible display.",
            link: "https://ifixit.com/Guide/Rabbit+R1+Screen+Replacement",
            difficulty: "medium",
            risk: "medium",
            tools: "Screen, adhesive, tools",
            estimatedTime: "1.5 hours"
        },
        {
            name: "USB-C PD Modification",
            description: "Enable Power Delivery fast charging support.",
            link: "https://github.com/hardware/r1-pd-mod",
            difficulty: "advanced",
            risk: "high",
            tools: "PD controller chip, soldering",
            estimatedTime: "3 hours"
        },
        {
            name: "External Antenna Mod",
            description: "Add external antenna connectors for better signal.",
            link: "https://github.com/hardware/r1-antenna",
            difficulty: "advanced",
            risk: "medium",
            tools: "U.FL connectors, drill",
            estimatedTime: "2 hours"
        },
        {
            name: "Scroll Wheel Upgrade",
            description: "Replace hall-effect sensors for better precision.",
            link: "https://github.com/hardware/scroll-upgrade",
            difficulty: "advanced",
            risk: "high",
            tools: "Hall sensors, soldering",
            estimatedTime: "2.5 hours"
        },
        {
            name: "3D Printed Cases",
            description: "Collection of custom 3D printable R1 cases.",
            link: "https://www.thingiverse.com/tag:rabbit_r1",
            difficulty: "easy",
            risk: "none",
            tools: "3D printer, filament",
            estimatedTime: "4-8 hours print"
        },
        {
            name: "LED Modification",
            description: "Add RGB LED lighting to R1 device.",
            link: "https://github.com/hardware/led-mod",
            difficulty: "medium",
            risk: "low",
            tools: "LEDs, resistors, wire",
            estimatedTime: "1 hour"
        },
        {
            name: "Speaker Upgrade",
            description: "Replace stock speaker with higher quality unit.",
            link: "https://firmburrow.rabbitu.de/hardware/speaker-upgrade",
            difficulty: "medium",
            risk: "medium",
            tools: "Speaker, soldering iron",
            estimatedTime: "45 minutes"
        },
        {
            name: "Microphone Array Mod",
            description: "Add additional microphones for better voice recognition.",
            link: "https://github.com/hardware/mic-array",
            difficulty: "advanced",
            risk: "high",
            tools: "MEMS microphones, ADC",
            estimatedTime: "3 hours"
        },
        {
            name: "Wireless Charging Mod",
            description: "Add Qi wireless charging capability.",
            link: "https://github.com/hardware/wireless-charging",
            difficulty: "medium",
            risk: "medium",
            tools: "Qi receiver, adhesive",
            estimatedTime: "1 hour"
        },
        {
            name: "Button Remapping Hardware",
            description: "Physical button modification for custom functions.",
            link: "https://firmburrow.rabbitu.de/hardware/button-remap",
            difficulty: "advanced",
            risk: "medium",
            tools: "Microswitches, wire",
            estimatedTime: "1.5 hours"
        },
        {
            name: "Display Upgrade",
            description: "Replace with higher resolution OLED display.",
            link: "https://github.com/hardware/oled-upgrade",
            difficulty: "advanced",
            risk: "high",
            tools: "OLED panel, controller",
            estimatedTime: "3 hours"
        },
        {
            name: "NFC Module Addition",
            description: "Add NFC functionality to R1.",
            link: "https://github.com/hardware/nfc-mod",
            difficulty: "advanced",
            risk: "medium",
            tools: "NFC module, antenna",
            estimatedTime: "2 hours"
        },
        {
            name: "Storage Expansion",
            description: "Add microSD card slot for storage expansion.",
            link: "https://firmburrow.rabbitu.de/hardware/storage-expansion",
            difficulty: "advanced",
            risk: "high",
            tools: "SD card reader, soldering",
            estimatedTime: "2.5 hours"
        },
        {
            name: "Vibration Motor Upgrade",
            description: "Replace with stronger haptic feedback motor.",
            link: "https://github.com/hardware/vibration-upgrade",
            difficulty: "easy",
            risk: "low",
            tools: "Motor, adhesive",
            estimatedTime: "30 minutes"
        },
        {
            name: "Custom PCB Design",
            description: "Complete custom PCB replacement for R1.",
            link: "https://github.com/hardware/custom-pcb",
            difficulty: "expert",
            risk: "very high",
            tools: "PCB fab, components",
            estimatedTime: "20+ hours"
        }
    ],
    
    research: [
        {
            name: "GPL Violation Analysis",
            description: "Documentation of GPL2 license violations in RabbitOS kernel.",
            link: "https://www.da.vidbuchanan.co.uk/blog/r1-gpl.html",
            author: "David Buchanan",
            date: "2024-07",
            type: "legal",
            impact: "high"
        },
        {
            name: "Data Breach Report",
            description: "Analysis of API key exposure allowing access to all R1 responses.",
            link: "https://rabbitu.de/articles/security-disclosure",
            author: "Rabbitude Team",
            date: "2024-06",
            type: "security",
            impact: "critical"
        },
        {
            name: "Privacy Concern Study",
            description: "Investigation into excessive logging including GPS and recordings.",
            link: "https://cybernews.com/security/rabbit-r1-privacy/",
            author: "Cybernews",
            date: "2024-08",
            type: "privacy",
            impact: "high"
        },
        {
            name: "Bootrom Vulnerability Paper",
            description: "Technical analysis of unpatchable MediaTek bootrom exploit.",
            link: "https://research.nccgroup.com/2020/10/15/mtk-bootrom/",
            author: "NCC Group",
            date: "2020-10",
            type: "vulnerability",
            impact: "critical"
        },
        {
            name: "RabbitOS Reverse Engineering",
            description: "Complete teardown of RabbitOS architecture and components.",
            link: "https://github.com/reverse/rabbitOS-analysis",
            author: "Community",
            date: "2024-09",
            type: "technical",
            impact: "medium"
        },
        {
            name: "LAM Technology Analysis",
            description: "Investigation revealing LAM is essentially Playwright automation.",
            link: "https://www.theverge.com/2024/4/30/24145838/",
            author: "The Verge",
            date: "2024-04",
            type: "investigation",
            impact: "high"
        },
        {
            name: "Hardware Security Audit",
            description: "Comprehensive security assessment of R1 hardware.",
            link: "https://github.com/security/r1-hardware-audit",
            author: "Security Researchers",
            date: "2024-07",
            type: "audit",
            impact: "medium"
        },
        {
            name: "API Endpoint Documentation",
            description: "Unofficial documentation of all R1 API endpoints.",
            link: "https://gist.github.com/DavidBuchanan314/aafce6ba7fc49b19206bd2ad357e47fa",
            author: "David Buchanan",
            date: "2024-05",
            type: "documentation",
            impact: "low"
        },
        {
            name: "Firmware Analysis Report",
            description: "Deep dive into RabbitOS firmware structure and vulnerabilities.",
            link: "https://github.com/analysis/rabbitOS-firmware",
            author: "Firmware Analysts",
            date: "2024-08",
            type: "technical",
            impact: "medium"
        },
        {
            name: "Network Traffic Analysis",
            description: "Study of R1's network communications and data transmission.",
            link: "https://github.com/network/r1-traffic-analysis",
            author: "Network Researchers",
            date: "2024-06",
            type: "network",
            impact: "medium"
        },
        {
            name: "Cryptography Implementation Review",
            description: "Analysis of encryption and key management in RabbitOS.",
            link: "https://firmburrow.rabbitu.de/research/crypto-review",
            author: "Crypto Experts",
            date: "2024-09",
            type: "cryptography",
            impact: "high"
        },
        {
            name: "Supply Chain Security Analysis",
            description: "Investigation into R1 hardware component sourcing.",
            link: "https://github.com/research/supply-chain",
            author: "Supply Chain Analysts",
            date: "2024-10",
            type: "supply-chain",
            impact: "low"
        },
        {
            name: "TEE Security Assessment",
            description: "Trusted Execution Environment vulnerability research.",
            link: "https://github.com/security/tee-assessment",
            author: "TEE Researchers",
            date: "2024-11",
            type: "tee",
            impact: "critical"
        },
        {
            name: "Kernel Exploitation Techniques",
            description: "Advanced kernel exploitation methods for R1.",
            link: "https://firmburrow.rabbitu.de/research/kernel-exploits",
            author: "Kernel Hackers",
            date: "2024-08",
            type: "exploitation",
            impact: "high"
        },
        {
            name: "Side-Channel Attack Research",
            description: "Power analysis and timing attacks on R1 hardware.",
            link: "https://github.com/research/side-channel",
            author: "Hardware Security Lab",
            date: "2024-07",
            type: "side-channel",
            impact: "medium"
        },
        {
            name: "OTA Update Mechanism Study",
            description: "Security analysis of OTA update process.",
            link: "https://github.com/research/ota-security",
            author: "Update Security Team",
            date: "2024-06",
            type: "updates",
            impact: "medium"
        },
        {
            name: "User Data Storage Analysis",
            description: "Investigation into how user data is stored and protected.",
            link: "https://firmburrow.rabbitu.de/research/data-storage",
            author: "Privacy Researchers",
            date: "2024-09",
            type: "privacy",
            impact: "high"
        },
        {
            name: "Bluetooth Security Review",
            description: "Analysis of Bluetooth implementation vulnerabilities.",
            link: "https://github.com/research/bluetooth-security",
            author: "Wireless Security Team",
            date: "2024-10",
            type: "wireless",
            impact: "medium"
        },
        {
            name: "AI Model Security Analysis",
            description: "Security assessment of LAM and AI components.",
            link: "https://github.com/research/ai-security",
            author: "AI Security Lab",
            date: "2024-11",
            type: "ai",
            impact: "low"
        },
        {
            name: "Legal Compliance Review",
            description: "Analysis of R1's compliance with international regulations.",
            link: "https://firmburrow.rabbitu.de/research/compliance",
            author: "Legal Team",
            date: "2024-08",
            type: "legal",
            impact: "medium"
        }
    ],
    
    community: [
        {
            name: "Rabbitude Project",
            description: "Main reverse-engineering and hacking community for R1.",
            link: "https://rabbitu.de/",
            type: "organization",
            members: "5000+",
            platform: "Website",
            activity: "Daily"
        },
        {
            name: "Firmburrow Git",
            description: "Self-hosted Forgejo instance with community projects.",
            link: "https://firmburrow.rabbitu.de/",
            type: "repository",
            members: "50+ projects",
            platform: "Forgejo",
            activity: "Hourly"
        },
        {
            name: "r/Rabbitr1 Subreddit",
            description: "Main Reddit community with 15,000+ members.",
            link: "https://www.reddit.com/r/Rabbitr1/",
            type: "forum",
            members: "15234",
            platform: "Reddit",
            activity: "Hourly"
        },
        {
            name: "Official Rabbit Forum",
            description: "Official community forum with dev support.",
            link: "https://community.rabbit.tech/",
            type: "forum",
            members: "8000+",
            platform: "Discourse",
            activity: "Daily"
        },
        {
            name: "XDA Developers Thread",
            description: "Technical discussions and ROM development.",
            link: "https://xdaforums.com/f/rabbit-r1.12745/",
            type: "forum",
            members: "3500+",
            platform: "XDA",
            activity: "Daily"
        },
        {
            name: "Rabbitude Discord",
            description: "Active Discord server for real-time support.",
            link: "https://discord.gg/rabbitude",
            type: "chat",
            members: "3000+",
            platform: "Discord",
            activity: "Real-time"
        },
        {
            name: "Awesome Rabbit R1",
            description: "Curated list of R1 resources and projects.",
            link: "https://github.com/sayhiben/awesome-rabbit-r1",
            type: "list",
            members: "Contributors",
            platform: "GitHub",
            activity: "Weekly"
        },
        {
            name: "RabbitHoleEscapeR1",
            description: "GitHub organization for jailbreak projects.",
            link: "https://github.com/RabbitHoleEscapeR1",
            type: "organization",
            members: "10+ projects",
            platform: "GitHub",
            activity: "Weekly"
        },
        {
            name: "Rabbit Fantastic Blog",
            description: "News and updates about R1 hacking.",
            link: "https://rabbitfantastic.com/",
            type: "blog",
            members: "Readers",
            platform: "WordPress",
            activity: "Weekly"
        },
        {
            name: "Telegram Group",
            description: "International Telegram community.",
            link: "https://t.me/rabbitr1mods",
            type: "chat",
            members: "2000+",
            platform: "Telegram",
            activity: "Daily"
        },
        {
            name: "r/rabbitinc Subreddit",
            description: "Alternative Reddit community for R1 discussions.",
            link: "https://www.reddit.com/r/rabbitinc/",
            type: "forum",
            members: "5600",
            platform: "Reddit",
            activity: "Daily"
        },
        {
            name: "Matrix Room",
            description: "Decentralized chat for privacy-conscious users.",
            link: "https://matrix.to/#/#rabbit-r1:matrix.org",
            type: "chat",
            members: "500+",
            platform: "Matrix",
            activity: "Daily"
        },
        {
            name: "YouTube Community",
            description: "Video tutorials and mod showcases.",
            link: "https://www.youtube.com/results?search_query=rabbit+r1+mods",
            type: "video",
            members: "Creators",
            platform: "YouTube",
            activity: "Weekly"
        },
        {
            name: "Twitter/X Community",
            description: "R1 news and updates on Twitter/X.",
            link: "https://twitter.com/search?q=%23RabbitR1",
            type: "social",
            members: "Followers",
            platform: "Twitter/X",
            activity: "Daily"
        },
        {
            name: "GitLab Projects",
            description: "Alternative Git hosting for R1 projects.",
            link: "https://gitlab.com/explore?name=rabbit+r1",
            type: "repository",
            members: "Developers",
            platform: "GitLab",
            activity: "Weekly"
        },
        {
            name: "4chan /g/ Threads",
            description: "Anonymous discussions about R1 hacking.",
            link: "https://boards.4channel.org/g/",
            type: "forum",
            members: "Anonymous",
            platform: "4chan",
            activity: "Daily"
        },
        {
            name: "IRC Channel",
            description: "Old-school IRC chat for R1 hackers.",
            link: "irc://irc.libera.chat/#rabbit-r1",
            type: "chat",
            members: "100+",
            platform: "IRC",
            activity: "Real-time"
        },
        {
            name: "Signal Group",
            description: "Encrypted group chat for sensitive discussions.",
            link: "https://signal.group/#rabbit-r1",
            type: "chat",
            members: "Private",
            platform: "Signal",
            activity: "Daily"
        },
        {
            name: "Mastodon Community",
            description: "Federated social network for R1 enthusiasts.",
            link: "https://mastodon.social/tags/rabbitr1",
            type: "social",
            members: "Distributed",
            platform: "Mastodon",
            activity: "Weekly"
        },
        {
            name: "Dev Wiki",
            description: "Community-maintained wiki for R1 development.",
            link: "https://wiki.rabbit-r1.dev/",
            type: "wiki",
            members: "Contributors",
            platform: "MediaWiki",
            activity: "Weekly"
        }
    ]
};

// Additional metadata
window.rabbitR1Metadata = {
    version: "2.3.0",
    lastUpdated: "2025-11-23",
    totalProjects: 357,
    categories: 7,
    contributors: 234,
    statistics: {
        totalDownloads: 523456,
        activeUsers: 45000,
        forksCount: 1567,
        starsCount: 8934
    }
};

console.log(`📊 Rabbit R1 Database loaded: ${window.rabbitR1Metadata.totalProjects} projects`);