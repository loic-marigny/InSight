from __future__ import annotations

import argparse
import csv
import json
import random
import hashlib
from dataclasses import dataclass, asdict
from datetime import date, timedelta
from pathlib import Path
from typing import Optional

SEED = 20260711
random.seed(SEED)
ROOT_DIR = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT_DIR / "data" / "demo-generated"


LOCATION_ROWS = [
    {"location_id": 1, "parent_location_id": None, "name": "AutoMotion Lyon Plant", "type": "Factory", "status": "Active"},
    {"location_id": 2, "parent_location_id": 1, "name": "Stamping Building", "type": "Building", "status": "Active"},
    {"location_id": 3, "parent_location_id": 1, "name": "Body Shop Building", "type": "Building", "status": "Active"},
    {"location_id": 4, "parent_location_id": 1, "name": "Paint Building", "type": "Building", "status": "Active"},
    {"location_id": 5, "parent_location_id": 1, "name": "Final Assembly Building", "type": "Building", "status": "Active"},
    {"location_id": 6, "parent_location_id": 1, "name": "Logistics Building", "type": "Building", "status": "Active"},
    {"location_id": 7, "parent_location_id": 1, "name": "Utilities Building", "type": "Building", "status": "Active"},
    {"location_id": 8, "parent_location_id": 2, "name": "Press Workshop", "type": "Workshop", "status": "Active"},
    {"location_id": 9, "parent_location_id": 3, "name": "Welding Workshop", "type": "Workshop", "status": "Active"},
    {"location_id": 10, "parent_location_id": 4, "name": "Paint Workshop", "type": "Workshop", "status": "Active"},
    {"location_id": 11, "parent_location_id": 5, "name": "Assembly Workshop", "type": "Workshop", "status": "Active"},
    {"location_id": 12, "parent_location_id": 6, "name": "Warehouse", "type": "Workshop", "status": "Active"},
    {"location_id": 13, "parent_location_id": 7, "name": "Energy Center", "type": "Workshop", "status": "Active"},
    {"location_id": 14, "parent_location_id": 8, "name": "Press Line 1", "type": "ProductionLine", "status": "Active"},
    {"location_id": 15, "parent_location_id": 8, "name": "Press Line 2", "type": "ProductionLine", "status": "Active"},
    {"location_id": 16, "parent_location_id": 9, "name": "Body Line A", "type": "ProductionLine", "status": "Active"},
    {"location_id": 17, "parent_location_id": 9, "name": "Body Line B", "type": "ProductionLine", "status": "Active"},
    {"location_id": 18, "parent_location_id": 10, "name": "Paint Line 1", "type": "ProductionLine", "status": "Active"},
    {"location_id": 19, "parent_location_id": 11, "name": "Assembly Line 1", "type": "ProductionLine", "status": "Active"},
    {"location_id": 20, "parent_location_id": 11, "name": "Assembly Line 2", "type": "ProductionLine", "status": "Active"},
    {"location_id": 21, "parent_location_id": 6, "name": "Receiving Zone", "type": "Zone", "status": "Active"},
    {"location_id": 22, "parent_location_id": 6, "name": "Shipping Zone", "type": "Zone", "status": "Active"},
    {"location_id": 23, "parent_location_id": 7, "name": "Compressor Zone", "type": "Zone", "status": "Active"},
    {"location_id": 24, "parent_location_id": 7, "name": "Electrical Zone", "type": "Zone", "status": "Active"},
    {"location_id": 25, "parent_location_id": 14, "name": "Press Station 01", "type": "Workstation", "status": "Active"},
    {"location_id": 26, "parent_location_id": 14, "name": "Press Station 02", "type": "Workstation", "status": "Active"},
    {"location_id": 27, "parent_location_id": 15, "name": "Press Station 03", "type": "Workstation", "status": "Active"},
    {"location_id": 28, "parent_location_id": 15, "name": "Press Station 04", "type": "Workstation", "status": "Active"},
    {"location_id": 29, "parent_location_id": 16, "name": "Robot Cell A1", "type": "Workstation", "status": "Active"},
    {"location_id": 30, "parent_location_id": 16, "name": "Robot Cell A2", "type": "Workstation", "status": "Active"},
    {"location_id": 31, "parent_location_id": 17, "name": "Robot Cell B1", "type": "Workstation", "status": "Active"},
    {"location_id": 32, "parent_location_id": 17, "name": "Robot Cell B2", "type": "Workstation", "status": "Active"},
    {"location_id": 33, "parent_location_id": 18, "name": "Paint Booth 1", "type": "Workstation", "status": "Active"},
    {"location_id": 34, "parent_location_id": 18, "name": "Paint Booth 2", "type": "Workstation", "status": "Active"},
    {"location_id": 35, "parent_location_id": 19, "name": "Trim Station", "type": "Workstation", "status": "Active"},
    {"location_id": 36, "parent_location_id": 19, "name": "Dashboard Station", "type": "Workstation", "status": "Active"},
    {"location_id": 37, "parent_location_id": 20, "name": "Door Assembly Station", "type": "Workstation", "status": "Active"},
    {"location_id": 38, "parent_location_id": 20, "name": "Final Inspection Station", "type": "Workstation", "status": "Active"},
    {"location_id": 39, "parent_location_id": 21, "name": "Receiving Dock 1", "type": "Workstation", "status": "Active"},
    {"location_id": 40, "parent_location_id": 22, "name": "Shipping Dock 1", "type": "Workstation", "status": "Inactive"},
]

LOCATION_DOMAINS = {
    **{i: "STP" for i in [2, 8, 14, 15, 25, 26, 27, 28]},
    **{i: "BDY" for i in [3, 9, 16, 17, 29, 30, 31, 32]},
    **{i: "PNT" for i in [4, 10, 18, 33, 34]},
    **{i: "ASM" for i in [5, 11, 19, 20, 35, 36, 37, 38]},
    **{i: "LOG" for i in [6, 12, 21, 22, 39, 40]},
    **{i: "UTL" for i in [7, 13, 23, 24]},
}
LOCATIONS = {
    row["location_id"]: (row["name"], LOCATION_DOMAINS[row["location_id"]])
    for row in LOCATION_ROWS if row["location_id"] in LOCATION_DOMAINS
}

DOMAIN_PREFIX = {
    "STP": "Stamping", "BDY": "Body shop", "PNT": "Paint",
    "ASM": "Assembly", "LOG": "Logistics", "UTL": "Utilities",
}

ALLOWED_STATUS = {"OPERATING", "STANDBY", "UNDER_MAINTENANCE", "OUT_OF_SERVICE", "DECOMMISSIONED"}
ALLOWED_CRITICALITY = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}

TYPE_RULES = {
    "PRESS": ["Schuler", "AIDA", "Komatsu"],
    "HYDRAULIC_POWER_UNIT": ["Bosch Rexroth", "Parker"],
    "HYDRAULIC_PUMP": ["Bosch Rexroth", "Parker"],
    "CONVEYOR": ["Bosch Rexroth", "Interroll", "Dürr"],
    "SHEET_FEEDER": ["Schuler", "AIDA"],
    "STACKER": ["Schuler", "Komatsu"],
    "INDUSTRIAL_ROBOT": ["ABB", "KUKA", "FANUC", "Yaskawa"],
    "SAFETY_SCANNER": ["SICK", "Keyence"],
    "PLC": ["Siemens", "Rockwell Automation", "Schneider Electric"],
    "WELDING_ROBOT": ["ABB", "KUKA", "FANUC", "Yaskawa"],
    "HANDLING_ROBOT": ["ABB", "KUKA", "FANUC"],
    "WELDING_CONTROLLER": ["Bosch Rexroth", "Fronius"],
    "WELDING_GUN": ["ARO", "NIMAK"],
    "VISION_SYSTEM": ["Cognex", "Keyence"],
    "FUME_EXTRACTION_UNIT": ["Nederman", "Donaldson"],
    "PAINTING_ROBOT": ["ABB", "FANUC", "Kawasaki"],
    "PAINT_PUMP": ["Graco", "Sames"],
    "PAINT_MIXING_UNIT": ["Dürr", "Sames"],
    "VENTILATION_UNIT": ["Dürr", "FläktGroup"],
    "OVEN": ["Dürr", "Eisenmann"],
    "AIR_FILTER_UNIT": ["Donaldson", "Camfil"],
    "TEMPERATURE_SENSOR": ["Endress+Hauser", "Siemens"],
    "LIFTING_SYSTEM": ["Konecranes", "Demag"],
    "TORQUE_TOOL": ["Atlas Copco", "Desoutter"],
    "LEAK_TESTER": ["ATEQ", "ForTest"],
    "WHEEL_ALIGNMENT_SYSTEM": ["Beissbarth", "Hunter"],
    "INDUSTRIAL_PC": ["Siemens", "Beckhoff"],
    "FORKLIFT": ["Toyota Material Handling", "Jungheinrich", "STILL"],
    "AGV": ["KUKA", "Daifuku", "Jungheinrich"],
    "DOCK_LEVELER": ["Hörmann", "ASSA ABLOY"],
    "ROLLER_CONVEYOR": ["Interroll", "Bosch Rexroth"],
    "PALLET_WRAPPER": ["Robopac", "Lantech"],
    "BARCODE_SCANNER": ["Zebra", "Datalogic"],
    "INDUSTRIAL_SCALE": ["Mettler Toledo", "Minebea Intec"],
    "CHARGING_STATION": ["Kempower", "Delta"],
    "AIR_COMPRESSOR": ["Atlas Copco", "Kaeser"],
    "AIR_DRYER": ["Atlas Copco", "Kaeser"],
    "COOLING_PUMP": ["Grundfos", "KSB"],
    "CHILLER": ["Trane", "Carrier"],
    "TRANSFORMER": ["ABB", "Siemens", "Schneider Electric"],
    "SWITCHGEAR": ["Siemens", "Schneider Electric", "ABB"],
    "UPS": ["Schneider Electric", "Eaton"],
    "EMERGENCY_GENERATOR": ["Caterpillar", "Cummins"],
    "ENERGY_METER": ["Schneider Electric", "Siemens"],
}

MODEL_PREFIX = {
    "Schuler": "MS", "AIDA": "DSF", "Komatsu": "H", "Bosch Rexroth": "Rex", "Parker": "HPU",
    "ABB": "IRB", "KUKA": "KR", "FANUC": "M", "Yaskawa": "GP", "Siemens": "S7",
    "Rockwell Automation": "ControlLogix", "Schneider Electric": "Modicon", "SICK": "microScan3",
    "Keyence": "SZ", "Fronius": "TPS", "ARO": "WeldGun", "NIMAK": "C-Gun", "Cognex": "In-Sight",
    "Nederman": "FilterMax", "Donaldson": "Torit", "Kawasaki": "K", "Graco": "E-Flo",
    "Sames": "Cyclomix", "Dürr": "Eco", "FläktGroup": "eQ", "Eisenmann": "E-Cure",
    "Camfil": "Gold", "Endress+Hauser": "iTEMP", "Konecranes": "CXT", "Demag": "DC",
    "Atlas Copco": "Tensor", "Desoutter": "CVI", "ATEQ": "F6", "ForTest": "TSeries",
    "Beissbarth": "Easy", "Hunter": "HawkEye", "Beckhoff": "C6", "Toyota Material Handling": "Traigo",
    "Jungheinrich": "EFG", "STILL": "RX", "Daifuku": "SmarTrack", "Hörmann": "HTL",
    "ASSA ABLOY": "DL", "Interroll": "RM", "Robopac": "Rotoplat", "Lantech": "Q",
    "Zebra": "DS", "Datalogic": "Matrix", "Mettler Toledo": "IND", "Minebea Intec": "Combics",
    "Kempower": "C-Series", "Delta": "DC", "Kaeser": "CSD", "Grundfos": "CR", "KSB": "Etanorm",
    "Trane": "RTAC", "Carrier": "AquaForce", "Eaton": "93PM", "Caterpillar": "C", "Cummins": "QSK",
}

@dataclass
class Asset:
    asset_id: int
    location_id: int
    asset_code: str
    name: str
    asset_type: str
    manufacturer: str
    model: str
    serial_number: str
    installation_date: str
    status: str
    criticality: str
    parent_asset_id: Optional[int]
    commissioning_date: str
    expected_lifetime_years: int
    created_at: str
    updated_at: str


def model_for(manufacturer: str, asset_type: str, sequence: int) -> str:
    prefix = MODEL_PREFIX.get(manufacturer, manufacturer.replace(" ", "")[:6])
    raw = f"{manufacturer}|{asset_type}|{sequence}|{SEED}".encode("utf-8")
    suffix = int(hashlib.sha256(raw).hexdigest()[:8], 16) % 900 + 100
    return f"{prefix}-{suffix}"



def make_date(year: int, month_min: int = 1, month_max: int = 10) -> date:
    month = random.randint(month_min, month_max)
    day = random.randint(1, 28)
    return date(year, month, day)


def lifetime_for(asset_type: str) -> int:
    if asset_type in {"PRESS", "OVEN", "TRANSFORMER", "SWITCHGEAR", "AIR_COMPRESSOR", "CHILLER"}:
        return random.choice([20, 25, 30])
    if "ROBOT" in asset_type or asset_type in {"CONVEYOR", "ROLLER_CONVEYOR", "AGV", "FORKLIFT"}:
        return random.choice([12, 15, 18])
    if asset_type in {"PLC", "VISION_SYSTEM", "INDUSTRIAL_PC", "BARCODE_SCANNER", "ENERGY_METER", "TEMPERATURE_SENSOR"}:
        return random.choice([8, 10, 12])
    return random.choice([10, 12, 15, 20])


def build_assets() -> list[Asset]:
    random.seed(SEED)
    specs = [
        # STP: 13
        (25,"PRESS","Main transfer press 01","CRITICAL",None,2009),(26,"PRESS","Main transfer press 02","CRITICAL",None,2009),
        (27,"PRESS","Structural parts press 03","CRITICAL",None,2015),(28,"PRESS","Structural parts press 04","HIGH",None,2015),
        (25,"HYDRAULIC_POWER_UNIT","Hydraulic power unit 01","HIGH",1,2010),(26,"HYDRAULIC_POWER_UNIT","Hydraulic power unit 02","HIGH",2,2010),
        (27,"SHEET_FEEDER","Sheet feeder 03","HIGH",3,2015),(28,"SHEET_FEEDER","Sheet feeder 04","HIGH",4,2015),
        (14,"CONVEYOR","Press line 1 transfer conveyor","HIGH",None,2012),(15,"CONVEYOR","Press line 2 transfer conveyor","HIGH",None,2015),
        (14,"INDUSTRIAL_ROBOT","Press line 1 transfer robot","MEDIUM",None,2018),(15,"PLC","Press line 2 master PLC","CRITICAL",None,2015),
        (14,"SAFETY_SCANNER","Press line 1 safety scanner","HIGH",None,2021),
        # BDY: 17
        (29,"WELDING_ROBOT","Welding robot A1-01","HIGH",None,2018),(29,"WELDING_ROBOT","Welding robot A1-02","HIGH",None,2018),
        (30,"WELDING_ROBOT","Welding robot A2-01","HIGH",None,2018),(30,"HANDLING_ROBOT","Handling robot A2-02","HIGH",None,2018),
        (31,"WELDING_ROBOT","Welding robot B1-01","HIGH",None,2014),(31,"WELDING_ROBOT","Welding robot B1-02","HIGH",None,2014),
        (32,"WELDING_ROBOT","Welding robot B2-01","HIGH",None,2014),(32,"HANDLING_ROBOT","Handling robot B2-02","HIGH",None,2014),
        (29,"WELDING_CONTROLLER","Welding controller A1","HIGH",14,2018),(30,"WELDING_CONTROLLER","Welding controller A2","HIGH",16,2018),
        (31,"WELDING_GUN","Servo welding gun B1","MEDIUM",18,2016),(32,"WELDING_GUN","Servo welding gun B2","MEDIUM",20,2016),
        (16,"CONVEYOR","Body line A skid conveyor","CRITICAL",None,2018),(17,"CONVEYOR","Body line B skid conveyor","CRITICAL",None,2014),
        (16,"VISION_SYSTEM","Body line A vision system","HIGH",None,2020),(17,"PLC","Body line B master PLC","CRITICAL",None,2014),
        (16,"FUME_EXTRACTION_UNIT","Body shop extraction unit","MEDIUM",None,2018),
        # PNT: 11
        (33,"PAINTING_ROBOT","Primer robot booth 1","HIGH",None,2019),(33,"PAINTING_ROBOT","Basecoat robot booth 1","HIGH",None,2019),
        (34,"PAINTING_ROBOT","Primer robot booth 2","HIGH",None,2019),(34,"PAINTING_ROBOT","Clearcoat robot booth 2","HIGH",None,2019),
        (33,"PAINT_PUMP","Paint circulation pump 1","HIGH",None,2019),(34,"PAINT_PUMP","Paint circulation pump 2","HIGH",None,2019),
        (18,"PAINT_MIXING_UNIT","Central paint mixing unit","CRITICAL",None,2019),(18,"VENTILATION_UNIT","Paint line ventilation unit","CRITICAL",None,2019),
        (18,"OVEN","Paint curing oven","CRITICAL",None,2019),(18,"CONVEYOR","Paint line overhead conveyor","CRITICAL",None,2019),
        (18,"AIR_FILTER_UNIT","Paint booth filtration unit","HIGH",None,2022),
        # ASM: 15
        (19,"CONVEYOR","Assembly line 1 conveyor","CRITICAL",None,2016),(20,"CONVEYOR","Assembly line 2 conveyor","CRITICAL",None,2013),
        (35,"LIFTING_SYSTEM","Trim station lifting system","HIGH",None,2016),(36,"LIFTING_SYSTEM","Dashboard lifting system","HIGH",None,2016),
        (37,"INDUSTRIAL_ROBOT","Door handling robot","HIGH",None,2013),(35,"TORQUE_TOOL","Trim torque tool 01","MEDIUM",None,2021),
        (36,"TORQUE_TOOL","Dashboard torque tool 01","MEDIUM",None,2021),(37,"TORQUE_TOOL","Door torque tool 01","MEDIUM",None,2020),
        (38,"VISION_SYSTEM","Final inspection vision system","HIGH",None,2022),(38,"LEAK_TESTER","Cabin leak tester","HIGH",None,2017),
        (38,"WHEEL_ALIGNMENT_SYSTEM","Wheel alignment system","HIGH",None,2017),(19,"PLC","Assembly line 1 master PLC","CRITICAL",None,2016),
        (20,"PLC","Assembly line 2 master PLC","CRITICAL",None,2013),(38,"INDUSTRIAL_PC","Final inspection industrial PC","MEDIUM",None,2023),
        (20,"SAFETY_SCANNER","Assembly line 2 safety scanner","HIGH",None,2020),
        # LOG: 10
        (21,"FORKLIFT","Receiving forklift 01","MEDIUM",None,2020),(21,"FORKLIFT","Receiving forklift 02","MEDIUM",None,2021),
        (22,"FORKLIFT","Shipping forklift 01","MEDIUM",None,2019),(21,"AGV","Inbound logistics AGV 01","HIGH",None,2022),
        (22,"AGV","Outbound logistics AGV 02","HIGH",None,2022),(39,"DOCK_LEVELER","Receiving dock leveler 1","HIGH",None,2012),
        (40,"DOCK_LEVELER","Shipping dock leveler 1","HIGH",None,2012),(21,"ROLLER_CONVEYOR","Receiving roller conveyor","MEDIUM",None,2018),
        (22,"PALLET_WRAPPER","Shipping pallet wrapper","LOW",None,2020),(22,"INDUSTRIAL_SCALE","Shipping industrial scale","LOW",None,2021),
        # UTL: 9
        (23,"AIR_COMPRESSOR","Main air compressor 01","CRITICAL",None,2011),(23,"AIR_COMPRESSOR","Backup air compressor 02","HIGH",None,2018),
        (23,"AIR_DRYER","Compressed air dryer","HIGH",None,2018),(23,"COOLING_PUMP","Utilities cooling pump","HIGH",None,2017),
        (23,"CHILLER","Process water chiller","CRITICAL",None,2017),(24,"TRANSFORMER","Plant transformer 01","CRITICAL",None,2008),
        (24,"SWITCHGEAR","Main medium-voltage switchgear","CRITICAL",None,2008),(24,"UPS","Control systems UPS","HIGH",None,2021),
        (24,"EMERGENCY_GENERATOR","Emergency generator","CRITICAL",None,2014),
    ]

    domain_counters = {d: 0 for d in DOMAIN_PREFIX}
    type_abbr = {
        "PRESS":"PRS","HYDRAULIC_POWER_UNIT":"HPU","HYDRAULIC_PUMP":"HPM","CONVEYOR":"CNV","SHEET_FEEDER":"SFD",
        "STACKER":"STK","INDUSTRIAL_ROBOT":"RBT","SAFETY_SCANNER":"SSC","PLC":"PLC","WELDING_ROBOT":"WBR",
        "HANDLING_ROBOT":"HBR","WELDING_CONTROLLER":"WCT","WELDING_GUN":"WGN","VISION_SYSTEM":"VIS",
        "FUME_EXTRACTION_UNIT":"FEU","PAINTING_ROBOT":"PRB","PAINT_PUMP":"PMP","PAINT_MIXING_UNIT":"PMX",
        "VENTILATION_UNIT":"VNT","OVEN":"OVN","AIR_FILTER_UNIT":"AFU","TEMPERATURE_SENSOR":"TMP",
        "LIFTING_SYSTEM":"LFT","TORQUE_TOOL":"TRQ","LEAK_TESTER":"LKT","WHEEL_ALIGNMENT_SYSTEM":"WAS",
        "INDUSTRIAL_PC":"IPC","FORKLIFT":"FLK","AGV":"AGV","DOCK_LEVELER":"DKL","ROLLER_CONVEYOR":"RCV",
        "PALLET_WRAPPER":"PWR","BARCODE_SCANNER":"BSC","INDUSTRIAL_SCALE":"SCL","CHARGING_STATION":"CHG",
        "AIR_COMPRESSOR":"ACP","AIR_DRYER":"ADR","COOLING_PUMP":"CLP","CHILLER":"CHL","TRANSFORMER":"TRF",
        "SWITCHGEAR":"SWG","UPS":"UPS","EMERGENCY_GENERATOR":"GEN","ENERGY_METER":"EMT",
    }

    assets: list[Asset] = []
    for i, (loc_id, asset_type, name, criticality, parent_id, install_year) in enumerate(specs, start=1):
        domain = LOCATIONS[loc_id][1]
        domain_counters[domain] += 1
        manufacturers = TYPE_RULES[asset_type]
        manufacturer = manufacturers[(domain_counters[domain] + i) % len(manufacturers)]
        install = make_date(install_year)
        commissioning = install + timedelta(days=random.randint(7, 45))

        # Mostly operating, with a few deliberate exceptions for dashboard demos.
        status = "OPERATING"
        if i in {28, 57, 72}: status = "UNDER_MAINTENANCE"
        if i in {65, 68}: status = "STANDBY"
        if i == 41: status = "OUT_OF_SERVICE"
        if i == 13: status = "DECOMMISSIONED"

        code = f"{domain}-{type_abbr[asset_type]}-{domain_counters[domain]:03d}"
        serial = f"{manufacturer.split()[0][:3].upper()}-{install_year}-{i:05d}"
        created = date(max(install_year, 2018), 1, 15)
        updated = date(2026, random.randint(1, 7), random.randint(1, 10))
        assets.append(Asset(
            asset_id=i,
            location_id=loc_id,
            asset_code=code,
            name=name,
            asset_type=asset_type,
            manufacturer=manufacturer,
            model=model_for(manufacturer, asset_type, i),
            serial_number=serial,
            installation_date=install.isoformat(),
            status=status,
            criticality=criticality,
            parent_asset_id=parent_id,
            commissioning_date=commissioning.isoformat(),
            expected_lifetime_years=lifetime_for(asset_type),
            created_at=created.isoformat(),
            updated_at=updated.isoformat(),
        ))
    return assets


def validate_assets(assets: list[Asset]) -> list[str]:
    errors: list[str] = []
    ids = {a.asset_id for a in assets}
    codes = [a.asset_code for a in assets]
    serials = [a.serial_number for a in assets]
    if len(ids) != len(assets): errors.append("Duplicate asset_id")
    if len(set(codes)) != len(codes): errors.append("Duplicate asset_code")
    if len(set(serials)) != len(serials): errors.append("Duplicate serial_number")

    for a in assets:
        if a.location_id not in LOCATIONS: errors.append(f"Asset {a.asset_id}: unknown location")
        if a.status not in ALLOWED_STATUS: errors.append(f"Asset {a.asset_id}: invalid status")
        if a.criticality not in ALLOWED_CRITICALITY: errors.append(f"Asset {a.asset_id}: invalid criticality")
        if a.asset_type not in TYPE_RULES: errors.append(f"Asset {a.asset_id}: unknown asset_type")
        elif a.manufacturer not in TYPE_RULES[a.asset_type]: errors.append(f"Asset {a.asset_id}: manufacturer/type mismatch")
        if a.parent_asset_id is not None:
            if a.parent_asset_id not in ids: errors.append(f"Asset {a.asset_id}: missing parent")
            elif a.parent_asset_id >= a.asset_id: errors.append(f"Asset {a.asset_id}: parent must precede child")
        install = date.fromisoformat(a.installation_date)
        commission = date.fromisoformat(a.commissioning_date)
        if commission < install: errors.append(f"Asset {a.asset_id}: commissioning before installation")
        if (commission - install).days > 60: errors.append(f"Asset {a.asset_id}: commissioning delay > 60 days")
        loc_domain = LOCATIONS[a.location_id][1]
        if not a.asset_code.startswith(loc_domain + "-"):
            errors.append(f"Asset {a.asset_id}: code/location domain mismatch")
    return errors


def write_outputs(assets: list[Asset]) -> None:
    rows = [asdict(a) for a in assets]
    csv_path = OUT_DIR / "assets.csv"
    json_path = OUT_DIR / "assets.json"
    report_path = OUT_DIR / "assets_validation_report.txt"

    with csv_path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader(); writer.writerows(rows)
    with json_path.open("w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)

    errors = validate_assets(assets)
    domain_counts: dict[str, int] = {}
    status_counts: dict[str, int] = {}
    for a in assets:
        domain = LOCATIONS[a.location_id][1]
        domain_counts[domain] = domain_counts.get(domain, 0) + 1
        status_counts[a.status] = status_counts.get(a.status, 0) + 1

    lines = [
        f"Seed: {SEED}", f"Assets generated: {len(assets)}", f"Validation errors: {len(errors)}",
        "Domain counts: " + json.dumps(domain_counts, sort_keys=True),
        "Status counts: " + json.dumps(status_counts, sort_keys=True),
    ]
    lines.extend(errors or ["All validation checks passed."])
    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    if errors:
        raise ValueError("Validation failed:\n" + "\n".join(errors))




# ---------------------------------------------------------------------------
# LOCATION SPECIFICATIONS
# ---------------------------------------------------------------------------

@dataclass
class LocationSpec:
    locationspec_id: int
    location_id: int
    spec_name: str
    spec_value: str
    unit: str
    data_type: str
    updated_at: str


LOCATION_SPEC_VALUES = {
    1: [
        ("site_area", 265000, "m²", "DECIMAL"),
        ("built_area", 175200, "m²", "DECIMAL"),
        ("opening_year", 2008, "", "INTEGER"),
        ("employee_count", 2450, "employees", "INTEGER"),
        ("annual_production_capacity", 220000, "vehicles/year", "INTEGER"),
        ("shift_pattern", "3x8", "", "TEXT"),
    ],
    2: [("floor_area", 28500, "m²", "DECIMAL"), ("construction_year", 2008, "", "INTEGER"), ("employee_capacity", 360, "employees", "INTEGER"), ("annual_energy_consumption", 18400, "MWh/year", "DECIMAL"), ("fire_risk_level", "MEDIUM", "", "TEXT")],
    3: [("floor_area", 34200, "m²", "DECIMAL"), ("construction_year", 2009, "", "INTEGER"), ("employee_capacity", 470, "employees", "INTEGER"), ("annual_energy_consumption", 22700, "MWh/year", "DECIMAL"), ("fire_risk_level", "HIGH", "", "TEXT")],
    4: [("floor_area", 21800, "m²", "DECIMAL"), ("construction_year", 2010, "", "INTEGER"), ("employee_capacity", 270, "employees", "INTEGER"), ("annual_energy_consumption", 31500, "MWh/year", "DECIMAL"), ("fire_risk_level", "HIGH", "", "TEXT")],
    5: [("floor_area", 46800, "m²", "DECIMAL"), ("construction_year", 2011, "", "INTEGER"), ("employee_capacity", 1050, "employees", "INTEGER"), ("annual_energy_consumption", 16800, "MWh/year", "DECIMAL"), ("fire_risk_level", "MEDIUM", "", "TEXT")],
    6: [("floor_area", 31500, "m²", "DECIMAL"), ("construction_year", 2012, "", "INTEGER"), ("employee_capacity", 210, "employees", "INTEGER"), ("annual_energy_consumption", 6200, "MWh/year", "DECIMAL"), ("fire_risk_level", "MEDIUM", "", "TEXT")],
    7: [("floor_area", 12400, "m²", "DECIMAL"), ("construction_year", 2008, "", "INTEGER"), ("employee_capacity", 90, "employees", "INTEGER"), ("annual_energy_consumption", 5400, "MWh/year", "DECIMAL"), ("fire_risk_level", "HIGH", "", "TEXT")],
    8: [("employee_count_per_shift", 115, "employees", "INTEGER"), ("operating_hours_per_day", 21, "hours/day", "DECIMAL"), ("safety_risk_level", "HIGH", "", "TEXT"), ("supervisor_team", "Stamping Operations", "", "TEXT")],
    9: [("employee_count_per_shift", 145, "employees", "INTEGER"), ("operating_hours_per_day", 22, "hours/day", "DECIMAL"), ("safety_risk_level", "HIGH", "", "TEXT"), ("supervisor_team", "Body Manufacturing", "", "TEXT")],
    10: [("employee_count_per_shift", 86, "employees", "INTEGER"), ("operating_hours_per_day", 22, "hours/day", "DECIMAL"), ("safety_risk_level", "HIGH", "", "TEXT"), ("supervisor_team", "Paint Operations", "", "TEXT")],
    11: [("employee_count_per_shift", 620, "employees", "INTEGER"), ("operating_hours_per_day", 21, "hours/day", "DECIMAL"), ("safety_risk_level", "MEDIUM", "", "TEXT"), ("supervisor_team", "Final Assembly", "", "TEXT")],
    12: [("employee_count_per_shift", 92, "employees", "INTEGER"), ("operating_hours_per_day", 20, "hours/day", "DECIMAL"), ("safety_risk_level", "MEDIUM", "", "TEXT"), ("supervisor_team", "Plant Logistics", "", "TEXT")],
    13: [("employee_count_per_shift", 34, "employees", "INTEGER"), ("operating_hours_per_day", 24, "hours/day", "DECIMAL"), ("safety_risk_level", "HIGH", "", "TEXT"), ("supervisor_team", "Utilities Operations", "", "TEXT")],
    14: [("production_family", "Body panels", "", "TEXT"), ("nominal_capacity", 620, "parts/hour", "DECIMAL"), ("target_availability", 92.5, "%", "DECIMAL"), ("operating_hours_per_day", 21, "hours/day", "DECIMAL"), ("employee_count_per_shift", 34, "employees", "INTEGER"), ("commissioning_year", 2012, "", "INTEGER")],
    15: [("production_family", "Structural parts", "", "TEXT"), ("nominal_capacity", 480, "parts/hour", "DECIMAL"), ("target_availability", 91, "%", "DECIMAL"), ("operating_hours_per_day", 19, "hours/day", "DECIMAL"), ("employee_count_per_shift", 29, "employees", "INTEGER"), ("commissioning_year", 2015, "", "INTEGER")],
    16: [("production_family", "Welded body shells", "", "TEXT"), ("nominal_capacity", 58, "bodies/hour", "DECIMAL"), ("target_availability", 94, "%", "DECIMAL"), ("operating_hours_per_day", 22, "hours/day", "DECIMAL"), ("employee_count_per_shift", 41, "employees", "INTEGER"), ("commissioning_year", 2018, "", "INTEGER")],
    17: [("production_family", "Welded body shells", "", "TEXT"), ("nominal_capacity", 52, "bodies/hour", "DECIMAL"), ("target_availability", 93, "%", "DECIMAL"), ("operating_hours_per_day", 20, "hours/day", "DECIMAL"), ("employee_count_per_shift", 38, "employees", "INTEGER"), ("commissioning_year", 2014, "", "INTEGER")],
    18: [("production_family", "Painted vehicle bodies", "", "TEXT"), ("nominal_capacity", 55, "vehicles/hour", "DECIMAL"), ("target_availability", 95, "%", "DECIMAL"), ("operating_hours_per_day", 22, "hours/day", "DECIMAL"), ("employee_count_per_shift", 52, "employees", "INTEGER"), ("commissioning_year", 2019, "", "INTEGER")],
    19: [("production_family", "Completed vehicles", "", "TEXT"), ("nominal_capacity", 57, "vehicles/hour", "DECIMAL"), ("target_availability", 93.5, "%", "DECIMAL"), ("operating_hours_per_day", 21, "hours/day", "DECIMAL"), ("employee_count_per_shift", 285, "employees", "INTEGER"), ("commissioning_year", 2016, "", "INTEGER")],
    20: [("production_family", "Completed vehicles", "", "TEXT"), ("nominal_capacity", 53, "vehicles/hour", "DECIMAL"), ("target_availability", 92, "%", "DECIMAL"), ("operating_hours_per_day", 20, "hours/day", "DECIMAL"), ("employee_count_per_shift", 260, "employees", "INTEGER"), ("commissioning_year", 2013, "", "INTEGER")],
    21: [("floor_area", 5600, "m²", "DECIMAL"), ("operating_hours_per_day", 20, "hours/day", "DECIMAL"), ("restricted_access", False, "", "BOOLEAN")],
    22: [("floor_area", 4900, "m²", "DECIMAL"), ("operating_hours_per_day", 18, "hours/day", "DECIMAL"), ("restricted_access", False, "", "BOOLEAN")],
    23: [("floor_area", 1800, "m²", "DECIMAL"), ("operating_hours_per_day", 24, "hours/day", "DECIMAL"), ("restricted_access", True, "", "BOOLEAN")],
    24: [("floor_area", 1450, "m²", "DECIMAL"), ("operating_hours_per_day", 24, "hours/day", "DECIMAL"), ("restricted_access", True, "", "BOOLEAN")],
}


def build_locationspec() -> list[LocationSpec]:
    rows: list[LocationSpec] = []
    spec_id = 1
    for location_id in sorted(LOCATION_SPEC_VALUES):
        updated = "2026-06-30" if location_id <= 20 else "2026-06-25"
        for name, value, unit, data_type in LOCATION_SPEC_VALUES[location_id]:
            if data_type == "BOOLEAN":
                value_str = "true" if value else "false"
            else:
                value_str = str(value)
            rows.append(LocationSpec(spec_id, location_id, name, value_str, unit, data_type, updated))
            spec_id += 1
    return rows


def validate_locationspec(rows: list[LocationSpec], locations: list[dict]) -> list[str]:
    errors: list[str] = []
    location_ids = {x["location_id"] for x in locations}
    ids = [r.locationspec_id for r in rows]
    if ids != list(range(1, len(rows) + 1)):
        errors.append("locationspec_id values must be continuous")
    seen: set[tuple[int, str]] = set()
    by_type: dict[str, list[int]] = {}
    location_by_id = {x["location_id"]: x for x in locations}
    for r in rows:
        if r.location_id not in location_ids:
            errors.append(f"LocationSpec {r.locationspec_id}: unknown location")
            continue
        key = (r.location_id, r.spec_name)
        if key in seen:
            errors.append(f"LocationSpec {r.locationspec_id}: duplicate spec for location")
        seen.add(key)
        if r.data_type not in {"TEXT", "INTEGER", "DECIMAL", "BOOLEAN"}:
            errors.append(f"LocationSpec {r.locationspec_id}: invalid data_type")
        by_type.setdefault(location_by_id[r.location_id]["type"], []).append(r.location_id)

    # Locations of the same comparable type must share a common core.
    expected_core = {
        "Building": {"floor_area", "construction_year", "employee_capacity", "annual_energy_consumption", "fire_risk_level"},
        "Workshop": {"employee_count_per_shift", "operating_hours_per_day", "safety_risk_level", "supervisor_team"},
        "ProductionLine": {"production_family", "nominal_capacity", "target_availability", "operating_hours_per_day", "employee_count_per_shift", "commissioning_year"},
        "Zone": {"floor_area", "operating_hours_per_day", "restricted_access"},
    }
    specs_by_location: dict[int, set[str]] = {}
    for r in rows:
        specs_by_location.setdefault(r.location_id, set()).add(r.spec_name)
    for location in locations:
        core = expected_core.get(location["type"])
        if core is not None and specs_by_location.get(location["location_id"], set()) != core:
            errors.append(f"Location {location['location_id']}: unexpected locationspec schema")
        if location["type"] == "Workstation" and location["location_id"] in specs_by_location:
            errors.append(f"Workstation {location['location_id']} must not have location specs")
    return errors


# ---------------------------------------------------------------------------
# ASSET SPECIFICATIONS
# ---------------------------------------------------------------------------

@dataclass
class AssetSpec:
    assetspec_id: int
    asset_id: int
    spec_name: str
    spec_value: str
    unit: str
    data_type: str
    updated_at: str


ROBOT_TYPES = {"INDUSTRIAL_ROBOT", "WELDING_ROBOT", "HANDLING_ROBOT", "PAINTING_ROBOT"}
CONVEYOR_TYPES = {"CONVEYOR", "ROLLER_CONVEYOR"}
ELECTRICAL_TYPES = {"PLC", "INDUSTRIAL_PC", "VISION_SYSTEM", "SAFETY_SCANNER", "BARCODE_SCANNER", "ENERGY_METER"}
ROTATING_TYPES = {"HYDRAULIC_PUMP", "PAINT_PUMP", "COOLING_PUMP", "AIR_COMPRESSOR", "AIR_DRYER", "CHILLER", "VENTILATION_UNIT", "FUME_EXTRACTION_UNIT", "AIR_FILTER_UNIT"}
MOBILE_TYPES = {"FORKLIFT", "AGV"}
POWER_TYPES = {"TRANSFORMER", "SWITCHGEAR", "UPS", "EMERGENCY_GENERATOR"}
TOOL_TYPES = {"TORQUE_TOOL", "WELDING_GUN", "WELDING_CONTROLLER", "LEAK_TESTER", "WHEEL_ALIGNMENT_SYSTEM"}
MATERIAL_HANDLING_TYPES = {"SHEET_FEEDER", "STACKER", "LIFTING_SYSTEM", "DOCK_LEVELER", "PALLET_WRAPPER", "INDUSTRIAL_SCALE"}


def _asset_specific_specs(asset: Asset, rng: random.Random) -> list[tuple[str, object, str, str]]:
    t = asset.asset_type
    if t == "PRESS":
        return [
            ("maximum_force", rng.choice([1600, 2000, 2500, 3200]), "t", "DECIMAL"),
            ("stroke_rate", rng.choice([12, 15, 18, 22]), "strokes/min", "DECIMAL"),
            ("table_width", rng.choice([3500, 4200, 5000]), "mm", "INTEGER"),
            ("drive_type", rng.choice(["HYDRAULIC", "SERVO_MECHANICAL"]), "", "TEXT"),
        ]
    if t in ROBOT_TYPES:
        payload = rng.choice([20, 40, 80, 120, 210, 250])
        return [
            ("payload", payload, "kg", "DECIMAL"),
            ("reach", rng.choice([1800, 2100, 2600, 3000]), "mm", "INTEGER"),
            ("repeatability", rng.choice([0.03, 0.05, 0.08, 0.1]), "mm", "DECIMAL"),
            ("axis_count", 6, "", "INTEGER"),
        ]
    if t in CONVEYOR_TYPES:
        return [
            ("length", rng.randint(18, 110), "m", "DECIMAL"),
            ("nominal_speed", round(rng.uniform(0.3, 1.8), 2), "m/s", "DECIMAL"),
            ("maximum_load", rng.choice([500, 1000, 1500, 2500]), "kg", "DECIMAL"),
            ("drive_power", rng.choice([5.5, 7.5, 11, 18.5, 30]), "kW", "DECIMAL"),
        ]
    if t in ELECTRICAL_TYPES:
        return [
            ("supply_voltage", rng.choice([24, 230, 400]), "V", "DECIMAL"),
            ("firmware_version", f"{rng.randint(2, 9)}.{rng.randint(0, 9)}.{rng.randint(0, 9)}", "", "TEXT"),
            ("communication_protocol", rng.choice(["PROFINET", "ETHERNET_IP", "MODBUS_TCP"]), "", "TEXT"),
            ("ip_rating", rng.choice(["IP54", "IP65", "IP67"]), "", "TEXT"),
        ]
    if t in ROTATING_TYPES:
        return [
            ("rated_power", rng.choice([7.5, 15, 30, 55, 90, 160, 250]), "kW", "DECIMAL"),
            ("nominal_flow", rng.choice([80, 150, 300, 650, 1200]), "m³/h", "DECIMAL"),
            ("nominal_pressure", rng.choice([3.5, 6, 7.5, 10]), "bar", "DECIMAL"),
            ("rotation_speed", rng.choice([1450, 2900]), "rpm", "INTEGER"),
        ]
    if t in MOBILE_TYPES:
        return [
            ("rated_capacity", rng.choice([1600, 2000, 2500, 3500]), "kg", "DECIMAL"),
            ("battery_capacity", rng.choice([40, 60, 80, 120]), "kWh", "DECIMAL"),
            ("maximum_speed", rng.choice([6, 10, 16, 20]), "km/h", "DECIMAL"),
            ("autonomy", rng.choice([6, 8, 10, 12]), "hours", "DECIMAL"),
        ]
    if t in POWER_TYPES:
        return [
            ("rated_power", rng.choice([500, 800, 1250, 2000, 5000]), "kVA", "DECIMAL"),
            ("input_voltage", rng.choice([400, 10000, 20000]), "V", "DECIMAL"),
            ("output_voltage", rng.choice([230, 400, 690]), "V", "DECIMAL"),
            ("efficiency", round(rng.uniform(94.0, 99.2), 1), "%", "DECIMAL"),
        ]
    if t in TOOL_TYPES:
        return [
            ("measurement_range", rng.choice([50, 100, 250, 500, 1000]), "Nm", "DECIMAL"),
            ("accuracy", rng.choice([0.5, 1.0, 1.5, 2.0]), "%", "DECIMAL"),
            ("cycle_time", round(rng.uniform(2.5, 18.0), 1), "s", "DECIMAL"),
            ("calibration_interval", rng.choice([180, 365]), "days", "INTEGER"),
        ]
    if t in MATERIAL_HANDLING_TYPES:
        return [
            ("maximum_load", rng.choice([1000, 2500, 5000, 10000]), "kg", "DECIMAL"),
            ("travel_speed", round(rng.uniform(0.1, 1.2), 2), "m/s", "DECIMAL"),
            ("rated_power", rng.choice([3, 5.5, 11, 22]), "kW", "DECIMAL"),
            ("safety_category", rng.choice(["PL_C", "PL_D", "PL_E"]), "", "TEXT"),
        ]
    if t == "HYDRAULIC_POWER_UNIT":
        return [
            ("reservoir_capacity", rng.choice([800, 1200, 1800, 2500]), "L", "DECIMAL"),
            ("maximum_pressure", rng.choice([210, 250, 315]), "bar", "DECIMAL"),
            ("motor_power", rng.choice([45, 75, 110, 160]), "kW", "DECIMAL"),
            ("pump_count", rng.choice([2, 3, 4]), "", "INTEGER"),
        ]
    if t == "PAINT_MIXING_UNIT":
        return [
            ("tank_capacity", rng.choice([500, 750, 1000]), "L", "DECIMAL"),
            ("component_count", rng.choice([3, 4, 5]), "", "INTEGER"),
            ("mixing_accuracy", rng.choice([0.5, 1.0]), "%", "DECIMAL"),
            ("maximum_flow", rng.choice([20, 35, 50]), "L/min", "DECIMAL"),
        ]
    if t == "OVEN":
        return [
            ("maximum_temperature", rng.choice([180, 200, 220]), "°C", "DECIMAL"),
            ("chamber_length", rng.choice([45, 60, 75]), "m", "DECIMAL"),
            ("heating_power", rng.choice([800, 1200, 1800]), "kW", "DECIMAL"),
            ("zone_count", rng.choice([4, 6, 8]), "", "INTEGER"),
        ]
    return [
        ("rated_power", rng.choice([3, 5.5, 11, 22, 45]), "kW", "DECIMAL"),
        ("maximum_load", rng.choice([100, 250, 500, 1000]), "kg", "DECIMAL"),
        ("ip_rating", rng.choice(["IP54", "IP65", "IP67"]), "", "TEXT"),
        ("control_mode", rng.choice(["AUTOMATIC", "SEMI_AUTOMATIC"]), "", "TEXT"),
    ]


def build_assetspec(assets: list[Asset]) -> list[AssetSpec]:
    rng = random.Random(SEED + 200)
    rows: list[AssetSpec] = []
    spec_id = 1
    reference_date = date(2026, 7, 1)
    for asset in assets:
        install = date.fromisoformat(asset.installation_date)
        age_days = (reference_date - install).days
        base_hours = max(500, int(age_days * rng.uniform(10.0, 18.0)))
        condition = max(45, min(99, int(98 - age_days / 420 + rng.gauss(0, 5))))
        common = [
            ("operating_hours", base_hours, "hours", "INTEGER"),
            ("condition_score", condition, "%", "INTEGER"),
            ("maintenance_interval", rng.choice([250, 500, 750, 1000, 2000]), "hours", "INTEGER"),
        ]
        for name, value, unit, data_type in common + _asset_specific_specs(asset, rng):
            rows.append(AssetSpec(
                assetspec_id=spec_id,
                asset_id=asset.asset_id,
                spec_name=name,
                spec_value=str(value),
                unit=unit,
                data_type=data_type,
                updated_at=asset.updated_at,
            ))
            spec_id += 1
    return rows


def validate_assetspec(rows: list[AssetSpec], assets: list[Asset]) -> list[str]:
    errors: list[str] = []
    asset_by_id = {a.asset_id: a for a in assets}
    ids = [r.assetspec_id for r in rows]
    if ids != list(range(1, len(rows) + 1)):
        errors.append("assetspec_id values must be continuous")
    seen: set[tuple[int, str]] = set()
    specs_by_asset: dict[int, set[str]] = {}
    for r in rows:
        if r.asset_id not in asset_by_id:
            errors.append(f"AssetSpec {r.assetspec_id}: unknown asset")
            continue
        key = (r.asset_id, r.spec_name)
        if key in seen:
            errors.append(f"AssetSpec {r.assetspec_id}: duplicate spec for asset")
        seen.add(key)
        specs_by_asset.setdefault(r.asset_id, set()).add(r.spec_name)
        if r.data_type not in {"TEXT", "INTEGER", "DECIMAL", "BOOLEAN"}:
            errors.append(f"AssetSpec {r.assetspec_id}: invalid data_type")

    # Assets of an identical type must have the same spec schema.
    schema_by_type: dict[str, set[str]] = {}
    for asset in assets:
        schema = specs_by_asset.get(asset.asset_id, set())
        if len(schema) != 7:
            errors.append(f"Asset {asset.asset_id}: expected 7 specs, got {len(schema)}")
        expected = schema_by_type.setdefault(asset.asset_type, schema)
        if schema != expected:
            errors.append(f"Asset type {asset.asset_type}: inconsistent spec schema")
    return errors


# ---------------------------------------------------------------------------
# WORK ORDERS
# ---------------------------------------------------------------------------

@dataclass
class WorkOrder:
    workorder_id: int
    asset_id: int
    workorder_code: str
    workorder_type: str
    priority: str
    status: str
    opened_at: str
    scheduled_start: str
    started_at: str
    completed_at: str
    downtime_hours: float
    labor_hours: float
    failure_category: str
    description: str
    technician_team: str
    cost_eur: float
    created_at: str
    updated_at: str


WORKORDER_TYPES = {"PREVENTIVE", "CORRECTIVE", "INSPECTION", "CALIBRATION"}
WORKORDER_PRIORITIES = {"LOW", "MEDIUM", "HIGH", "URGENT"}
WORKORDER_STATUSES = {"COMPLETED", "IN_PROGRESS", "OPEN", "PLANNED", "CANCELLED"}

FAILURE_CATEGORIES = {
    "PRESS": ["HYDRAULIC", "MECHANICAL", "CONTROL"],
    "HYDRAULIC_POWER_UNIT": ["HYDRAULIC", "LEAK", "OVERHEATING"],
    "CONVEYOR": ["MECHANICAL", "MOTOR", "SENSOR"],
    "WELDING_ROBOT": ["ROBOT_AXIS", "WELDING", "CONTROL"],
    "HANDLING_ROBOT": ["ROBOT_AXIS", "GRIPPER", "CONTROL"],
    "PAINTING_ROBOT": ["ROBOT_AXIS", "PAINT_CIRCUIT", "CONTROL"],
    "INDUSTRIAL_ROBOT": ["ROBOT_AXIS", "GRIPPER", "CONTROL"],
    "PLC": ["CONTROL", "NETWORK", "POWER_SUPPLY"],
    "VISION_SYSTEM": ["CAMERA", "LIGHTING", "SOFTWARE"],
    "AIR_COMPRESSOR": ["PRESSURE", "OVERHEATING", "LUBRICATION"],
    "TRANSFORMER": ["ELECTRICAL", "OVERHEATING", "INSULATION"],
    "SWITCHGEAR": ["ELECTRICAL", "PROTECTION", "CONTROL"],
    "FORKLIFT": ["BATTERY", "HYDRAULIC", "MECHANICAL"],
    "AGV": ["BATTERY", "NAVIGATION", "SAFETY_SENSOR"],
}


def _failure_category(asset_type: str, rng: random.Random) -> str:
    if asset_type in FAILURE_CATEGORIES:
        return rng.choice(FAILURE_CATEGORIES[asset_type])
    if asset_type in ROTATING_TYPES:
        return rng.choice(["BEARING", "SEAL", "OVERHEATING", "VIBRATION"])
    if asset_type in ELECTRICAL_TYPES or asset_type in POWER_TYPES:
        return rng.choice(["ELECTRICAL", "NETWORK", "POWER_SUPPLY"])
    if asset_type in TOOL_TYPES:
        return rng.choice(["CALIBRATION", "WEAR", "SENSOR"])
    return rng.choice(["MECHANICAL", "ELECTRICAL", "SENSOR", "OTHER"])


def _team_for(asset: Asset) -> str:
    domain = LOCATIONS[asset.location_id][1]
    return {
        "STP": "Stamping Maintenance",
        "BDY": "Body Shop Maintenance",
        "PNT": "Paint Systems Maintenance",
        "ASM": "Assembly Maintenance",
        "LOG": "Logistics Maintenance",
        "UTL": "Utilities Maintenance",
    }[domain]


def build_workorders(assets: list[Asset], count: int = 180) -> list[WorkOrder]:
    rng = random.Random(SEED + 300)
    reference_date = date(2026, 7, 11)
    asset_weights = []
    for a in assets:
        age = max(1, reference_date.year - date.fromisoformat(a.installation_date).year)
        criticality_factor = {"LOW": 0.6, "MEDIUM": 1.0, "HIGH": 1.5, "CRITICAL": 2.0}[a.criticality]
        status_factor = 1.8 if a.status in {"UNDER_MAINTENANCE", "OUT_OF_SERVICE"} else 1.0
        asset_weights.append(age * criticality_factor * status_factor)

    rows: list[WorkOrder] = []
    for i in range(1, count + 1):
        asset = rng.choices(assets, weights=asset_weights, k=1)[0]
        opened = date(2024, 1, 1) + timedelta(days=rng.randint(0, (reference_date - date(2024, 1, 1)).days))
        wo_type = rng.choices(
            ["PREVENTIVE", "CORRECTIVE", "INSPECTION", "CALIBRATION"],
            weights=[38, 37, 18, 7],
            k=1,
        )[0]
        if wo_type == "CORRECTIVE":
            priority = rng.choices(["MEDIUM", "HIGH", "URGENT"], weights=[35, 45, 20], k=1)[0]
            failure = _failure_category(asset.asset_type, rng)
            description = f"Investigate and repair {failure.lower().replace('_', ' ')} issue on {asset.name}."
        elif wo_type == "PREVENTIVE":
            priority = rng.choices(["LOW", "MEDIUM", "HIGH"], weights=[20, 65, 15], k=1)[0]
            failure = "NONE"
            description = f"Perform scheduled preventive maintenance on {asset.name}."
        elif wo_type == "CALIBRATION":
            priority = "MEDIUM"
            failure = "CALIBRATION"
            description = f"Calibrate and verify measurement accuracy of {asset.name}."
        else:
            priority = rng.choice(["LOW", "MEDIUM"])
            failure = "NONE"
            description = f"Carry out condition and safety inspection of {asset.name}."

        # Historical work orders are mostly completed; recent ones include open states.
        age_from_reference = (reference_date - opened).days
        if age_from_reference > 45:
            status = rng.choices(["COMPLETED", "CANCELLED"], weights=[97, 3], k=1)[0]
        else:
            status = rng.choices(
                ["COMPLETED", "IN_PROGRESS", "OPEN", "PLANNED", "CANCELLED"],
                weights=[35, 18, 20, 24, 3],
                k=1,
            )[0]

        scheduled = opened + timedelta(days=rng.randint(0, 12))
        started = ""
        completed = ""
        downtime = 0.0
        labor = 0.0
        if status == "COMPLETED":
            start_date = scheduled + timedelta(days=rng.randint(0, 2))
            duration_days = rng.randint(0, 3)
            complete_date = start_date + timedelta(days=duration_days)
            started = start_date.isoformat()
            completed = complete_date.isoformat()
            labor = round(rng.uniform(1.0, 18.0 if wo_type == "CORRECTIVE" else 10.0), 1)
            downtime = round(
                rng.uniform(0.2, labor * (1.0 if asset.criticality in {"HIGH", "CRITICAL"} else 0.6)),
                1,
            ) if wo_type == "CORRECTIVE" else round(rng.uniform(0, 2.5), 1)
        elif status == "IN_PROGRESS":
            started = max(scheduled, reference_date - timedelta(days=rng.randint(0, 5))).isoformat()
            labor = round(rng.uniform(0.5, 8.0), 1)
            downtime = round(rng.uniform(0, 6.0), 1) if wo_type == "CORRECTIVE" else 0.0

        cost_factor = {"LOW": 0.7, "MEDIUM": 1.0, "HIGH": 1.6, "URGENT": 2.4}[priority]
        base_cost = labor * rng.uniform(75, 145)
        if wo_type == "CORRECTIVE":
            base_cost += rng.uniform(150, 4500)
        cost = round(base_cost * cost_factor, 2)

        updated_date = reference_date if status in {"OPEN", "PLANNED", "IN_PROGRESS"} else (
            date.fromisoformat(completed) if completed else opened
        )
        rows.append(WorkOrder(
            workorder_id=i,
            asset_id=asset.asset_id,
            workorder_code=f"WO-{opened.year}-{i:05d}",
            workorder_type=wo_type,
            priority=priority,
            status=status,
            opened_at=opened.isoformat(),
            scheduled_start=scheduled.isoformat(),
            started_at=started,
            completed_at=completed,
            downtime_hours=downtime,
            labor_hours=labor,
            failure_category=failure,
            description=description,
            technician_team=_team_for(asset),
            cost_eur=cost,
            created_at=opened.isoformat(),
            updated_at=updated_date.isoformat(),
        ))
    return rows


def validate_workorders(rows: list[WorkOrder], assets: list[Asset]) -> list[str]:
    errors: list[str] = []
    asset_ids = {a.asset_id for a in assets}
    ids = [r.workorder_id for r in rows]
    codes = [r.workorder_code for r in rows]
    if ids != list(range(1, len(rows) + 1)):
        errors.append("workorder_id values must be continuous")
    if len(set(codes)) != len(codes):
        errors.append("Duplicate workorder_code")
    for r in rows:
        if r.asset_id not in asset_ids:
            errors.append(f"WorkOrder {r.workorder_id}: unknown asset")
        if r.workorder_type not in WORKORDER_TYPES:
            errors.append(f"WorkOrder {r.workorder_id}: invalid type")
        if r.priority not in WORKORDER_PRIORITIES:
            errors.append(f"WorkOrder {r.workorder_id}: invalid priority")
        if r.status not in WORKORDER_STATUSES:
            errors.append(f"WorkOrder {r.workorder_id}: invalid status")
        opened = date.fromisoformat(r.opened_at)
        scheduled = date.fromisoformat(r.scheduled_start)
        if scheduled < opened:
            errors.append(f"WorkOrder {r.workorder_id}: scheduled before opened")
        if r.started_at and date.fromisoformat(r.started_at) < scheduled:
            errors.append(f"WorkOrder {r.workorder_id}: started before scheduled")
        if r.completed_at:
            if not r.started_at:
                errors.append(f"WorkOrder {r.workorder_id}: completed without start")
            elif date.fromisoformat(r.completed_at) < date.fromisoformat(r.started_at):
                errors.append(f"WorkOrder {r.workorder_id}: completed before started")
        if r.status == "COMPLETED" and not r.completed_at:
            errors.append(f"WorkOrder {r.workorder_id}: completed status without date")
        if r.status in {"OPEN", "PLANNED", "IN_PROGRESS"} and r.completed_at:
            errors.append(f"WorkOrder {r.workorder_id}: open status with completion date")
        if r.downtime_hours < 0 or r.labor_hours < 0 or r.cost_eur < 0:
            errors.append(f"WorkOrder {r.workorder_id}: negative numeric value")
    return errors


def write_generic_outputs(dataset_name: str, rows: list, errors: list[str], summary: list[str]) -> None:
    dictionaries = [asdict(row) if hasattr(row, "__dataclass_fields__") else dict(row) for row in rows]
    if not dictionaries:
        raise ValueError(f"No rows generated for {dataset_name}")
    csv_path = OUT_DIR / f"{dataset_name}.csv"
    json_path = OUT_DIR / f"{dataset_name}.json"
    report_path = OUT_DIR / f"{dataset_name}_validation_report.txt"
    with csv_path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=list(dictionaries[0].keys()))
        writer.writeheader()
        writer.writerows(dictionaries)
    with json_path.open("w", encoding="utf-8") as f:
        json.dump(dictionaries, f, ensure_ascii=False, indent=2)
    lines = [f"Seed: {SEED}", f"Rows generated: {len(rows)}", f"Validation errors: {len(errors)}"] + summary
    lines.extend(errors or ["All validation checks passed."])
    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    if errors:
        raise ValueError(f"{dataset_name} validation failed:\n" + "\n".join(errors))




ALLOWED_LOCATION_TYPES = {"Factory", "Building", "Workshop", "ProductionLine", "Zone", "Workstation"}
ALLOWED_LOCATION_STATUS = {"Active", "Inactive"}
ALLOWED_PARENT_TYPES = {
    "Factory": {None}, "Building": {"Factory"}, "Workshop": {"Building"},
    "ProductionLine": {"Workshop"}, "Zone": {"Building"},
    "Workstation": {"ProductionLine", "Zone"},
}
EXPECTED_LOCATION_TYPE_COUNTS = {
    "Factory": 1, "Building": 6, "Workshop": 6,
    "ProductionLine": 7, "Zone": 4, "Workstation": 16,
}

def build_locations() -> list[dict]:
    return [dict(row) for row in LOCATION_ROWS]

def validate_locations(locations: list[dict]) -> list[str]:
    errors: list[str] = []
    ids = [row["location_id"] for row in locations]
    by_id = {row["location_id"]: row for row in locations}
    if len(locations) != 40: errors.append(f"Expected 40 locations, got {len(locations)}")
    if ids != list(range(1, 41)): errors.append("location_id values must be continuous from 1 to 40")
    if len({row["name"] for row in locations}) != len(locations): errors.append("Duplicate location name")
    type_counts: dict[str, int] = {}
    inactive_count = 0
    root_count = 0
    for row in locations:
        type_counts[row["type"]] = type_counts.get(row["type"], 0) + 1
        inactive_count += row["status"] == "Inactive"
        root_count += row["parent_location_id"] is None
        if row["type"] not in ALLOWED_LOCATION_TYPES: errors.append(f"Location {row['location_id']}: invalid type")
        if row["status"] not in ALLOWED_LOCATION_STATUS: errors.append(f"Location {row['location_id']}: invalid status")
        parent_type = None if row["parent_location_id"] is None else by_id[row["parent_location_id"]]["type"]
        if parent_type not in ALLOWED_PARENT_TYPES[row["type"]]:
            errors.append(f"Location {row['location_id']}: invalid parent type {parent_type}")
    if type_counts != EXPECTED_LOCATION_TYPE_COUNTS: errors.append("Unexpected type counts")
    if root_count != 1: errors.append("Expected exactly one root")
    if inactive_count != 1: errors.append("Expected exactly one inactive location")
    return errors

def write_location_outputs(locations: list[dict]) -> None:
    errors = validate_locations(locations)
    write_generic_outputs("locations", locations, errors, [
        "Type counts: " + json.dumps({t: sum(1 for x in locations if x["type"] == t) for t in EXPECTED_LOCATION_TYPE_COUNTS}, sort_keys=True)
    ])


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate validated demo datasets for the automotive CMMS project.")
    parser.add_argument("dataset", choices=["locations", "locationspec", "assets", "assetspec", "workorders", "all"])
    return parser.parse_args()

def main() -> None:
    args = parse_args()
    locations = build_locations()
    assets = build_assets()

    if args.dataset in {"locations", "all"}:
        write_location_outputs(locations)
        print(f"Generated {len(locations)} validated locations in {OUT_DIR}")

    if args.dataset in {"locationspec", "all"}:
        rows = build_locationspec()
        errors = validate_locationspec(rows, locations)
        write_generic_outputs("locationspec", rows, errors, [f"Locations covered: {len({r.location_id for r in rows})}"])
        print(f"Generated {len(rows)} validated location specs in {OUT_DIR}")

    if args.dataset in {"assets", "all"}:
        write_outputs(assets)
        print(f"Generated {len(assets)} validated assets in {OUT_DIR}")

    if args.dataset in {"assetspec", "all"}:
        rows = build_assetspec(assets)
        errors = validate_assetspec(rows, assets)
        write_generic_outputs("assetspec", rows, errors, [
            f"Assets covered: {len({r.asset_id for r in rows})}",
            f"Specs per asset: {len(rows) // len(assets)}",
        ])
        print(f"Generated {len(rows)} validated asset specs in {OUT_DIR}")

    if args.dataset in {"workorders", "all"}:
        rows = build_workorders(assets)
        errors = validate_workorders(rows, assets)
        status_counts = {s: sum(1 for r in rows if r.status == s) for s in sorted(WORKORDER_STATUSES)}
        type_counts = {t: sum(1 for r in rows if r.workorder_type == t) for t in sorted(WORKORDER_TYPES)}
        write_generic_outputs("workorders", rows, errors, [
            "Status counts: " + json.dumps(status_counts, sort_keys=True),
            "Type counts: " + json.dumps(type_counts, sort_keys=True),
        ])
        print(f"Generated {len(rows)} validated work orders in {OUT_DIR}")

if __name__ == "__main__":
    main()
