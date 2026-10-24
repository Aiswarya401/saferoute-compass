-- Sample (simulated) data. Phone numbers are fake placeholders.
USE saferoute;

INSERT INTO places (name, type, distance_km, open_24h, phone) VALUES
('Harbour View Hotel','hotel',0.8,TRUE,'+910000000101'),
('Lotus Residency','hotel',1.9,TRUE,'+910000000102'),
('Green Leaf Lodge','lodge',1.2,TRUE,'+910000000103'),
('Traveller''s Rest Lodge','lodge',2.6,FALSE,'+910000000104'),
('Brew Corner Café','cafe',0.4,FALSE,'+910000000105'),
('Night Owl Café','cafe',1.1,TRUE,'+910000000106'),
('Spice Route Restaurant','restaurant',0.7,FALSE,'+910000000107'),
('Coastal Kitchen','restaurant',1.6,FALSE,'+910000000108'),
('Central Police Station','police',0.9,TRUE,'+910000000109'),
('North Police Outpost','police',2.2,TRUE,'+910000000110'),
('City General Hospital','hospital',1.4,TRUE,'+910000000111'),
('St. Mary''s Clinic','hospital',2.9,FALSE,'+910000000112'),
('CarePlus Pharmacy','pharmacy',0.5,TRUE,'+910000000113'),
('MediQuick Pharmacy','pharmacy',1.8,FALSE,'+910000000114');

-- Demo user: register through the app instead of inserting here,
-- so the password is hashed by the backend and never stored in source.
