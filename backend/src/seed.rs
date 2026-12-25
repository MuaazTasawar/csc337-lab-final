use crate::store::{Resource, Role, User};

pub fn users() -> Vec<User> {
    // Test users given in the exam paper.
    [
        (1, "student1", "Student One", Role::Student),
        (2, "student2", "Student Two", Role::Student),
        (3, "staff1", "Staff One", Role::Staff),
    ]
    .into_iter()
    .map(|(id, username, name, role)| User {
        id,
        username: username.into(),
        name: name.into(),
        role,
        password_hash: bcrypt::hash("pass1234", if cfg!(debug_assertions) { 4 } else { 10 }).expect("bcrypt"),
    })
    .collect()
}

type Row = (&'static str, &'static str, &'static str, &'static str, &'static str, [&'static str; 3], u32);

#[rustfmt::skip]
const ROWS: &[Row] = &[
    ("Digital oscilloscope", "oscilloscope", "Measurement", "Electronics Lab, bay 1", "Two-channel bench scope for looking at signals over time. Comes with two passive probes and a power lead.", ["100 MHz bandwidth", "2 channels", "1 GSa/s sample rate"], 5),
    ("Digital multimeter", "multimeter", "Measurement", "Electronics Lab, bay 1", "Handheld meter for voltage, current, resistance and continuity. Test leads are in the pouch.", ["True RMS", "Up to 600 V", "Auto-ranging"], 10),
    ("Arduino Uno kit", "arduino", "Boards", "Embedded Lab, drawer 4", "Uno board with a USB cable, breadboard and jumper wires. Enough to finish the first six embedded labs.", ["ATmega328P", "14 digital I/O pins", "USB cable included"], 8),
    ("Raspberry Pi 4", "raspberry", "Boards", "Embedded Lab, drawer 5", "Single-board computer with a power supply and a 32 GB card that already has Raspberry Pi OS on it.", ["4 GB RAM", "Wi-Fi and Ethernet", "32 GB card included"], 3),
    ("Soldering station", "soldering", "Workshop", "Workshop, bench 2", "Temperature-controlled iron with a stand and sponge. Use it under the extraction hood.", ["200 to 450 °C", "60 W", "Two spare tips"], 2),
    ("Bench power supply", "power", "Power", "Electronics Lab, bay 2", "Adjustable DC supply with current limiting, so a wiring mistake trips the supply before it burns the board.", ["0 to 30 V", "0 to 5 A", "Current limiting"], 4),
    ("Function generator", "generator", "Measurement", "Electronics Lab, bay 2", "Produces sine, square and triangle waves for testing filters and amplifiers.", ["25 MHz", "Sine, square, triangle", "BNC output"], 3),
    ("Stereo microscope", "microscope", "Inspection", "Workshop, bench 1", "For checking solder joints and fine-pitch parts. The ring light is built in.", ["10x to 40x zoom", "LED ring light", "100 mm working distance"], 2),
    ("Digital calipers", "calipers", "Workshop", "Workshop, drawer 1", "Measures inside, outside and depth. Close the jaws and zero it before you start.", ["0 to 150 mm", "0.01 mm resolution", "Spare battery included"], 6),
    ("3D printer", "printer", "Workshop", "Maker Space", "Desktop printer for enclosures and brackets. Bring your sliced file on an SD card.", ["220 x 220 x 250 mm", "PLA and PETG", "0.4 mm nozzle"], 1),
    ("Logic analyser", "logic", "Measurement", "Embedded Lab, drawer 2", "Captures digital signals and decodes I2C, SPI and UART on your laptop.", ["8 channels", "24 MHz", "USB powered"], 5),
    ("Handheld multimeter, compact", "multimeter", "Measurement", "Electronics Lab, bay 3", "Pocket-sized meter for quick checks in the field. Less precise than the bench model.", ["Up to 300 V", "Manual ranging", "Built-in leads"], 7),
    ("ESP32 development kit", "arduino", "Boards", "Embedded Lab, drawer 4", "Wi-Fi and Bluetooth board for IoT projects, with a sensor pack and jumper wires.", ["Dual-core 240 MHz", "Wi-Fi and Bluetooth", "Sensor pack included"], 9),
    ("Mixed-signal oscilloscope", "oscilloscope", "Measurement", "Electronics Lab, bay 1", "Four analogue channels plus digital inputs, for debugging a whole board at once.", ["200 MHz bandwidth", "4 + 16 channels", "Protocol decoding"], 2),
    ("Jetson Nano kit", "raspberry", "Boards", "AI Lab, cabinet 1", "Small computer with a GPU for running vision models at the edge. Fan and power supply included.", ["128-core GPU", "4 GB RAM", "Camera connector"], 2),
    ("Programmable power supply", "power", "Power", "Power Lab, bay 1", "Two outputs that can be scripted over USB for automated tests.", ["2 x 0 to 32 V", "USB control", "1 mV resolution"], 2),
];

pub fn resources() -> Vec<Resource> {
    ROWS.iter()
        .zip(1..)
        .map(|((name, kind, category, location, description, specs, total), id)| Resource {
            id,
            name: (*name).into(),
            kind: (*kind).into(),
            category: (*category).into(),
            location: (*location).into(),
            description: (*description).into(),
            specs: specs.iter().map(|s| (*s).into()).collect(),
            total_quantity: *total,
            available_quantity: *total,
        })
        .collect()
}
