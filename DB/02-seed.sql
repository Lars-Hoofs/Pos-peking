SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
GO

INSERT INTO Staff (Name, Role, CodeHash) VALUES
(N'Lars',   1, '5578b5ebe1e74d3e57bb4f2e27099442:64bc5fdc773041b41abd928a80d8691611d4c2b001a44acbed4fa707be964d43'),
(N'Jieou',  1, '3eb8ba5423b162cea933e185cd45ae51:8900ac2e70a1643ce7cccac078998eef7a58805662320d7e3276565e6ef12e4f'),
(N'Keuken', 2, 'a5b2f900218f954e3459ba73c5326d55:a3a2b9ca94be12ed2c2941c35b08afb69b6c3c06a04c57a399f1a7233d94235c');

INSERT INTO DiningTable (Name) VALUES
(N'1'), (N'2'), (N'3'), (N'4'), (N'5'), (N'6'), (N'7'), (N'8'), (N'9'), (N'10'), (N'11'), (N'12'), (N'13'), (N'14'), (N'15'), (N'16');

INSERT INTO Category (Name, SortOrder) VALUES
(N'Voorgerechten', 1), (N'Nasi en bami', 2), (N'Hoofdgerechten', 3), (N'IJs', 4);

INSERT INTO Product (Name, CategoryId, Price)
SELECT p.Name, c.Id, p.Price
FROM (VALUES
    (N'Tomatensoep',                N'Voorgerechten',  4.50),
    (N'Kippensoep',                 N'Voorgerechten',  4.50),
    (N'Loempia',                    N'Voorgerechten',  5.50),
    (N'Mini loempia''s',            N'Voorgerechten',  5.00),
    (N'Nasi goreng met kip',        N'Nasi en bami',  10.00),
    (N'Nasi goreng speciaal',       N'Nasi en bami',  10.20),
    (N'Bami goreng met kip',        N'Nasi en bami',  10.00),
    (N'Bami goreng speciaal',       N'Nasi en bami',  10.20),
    (N'Babi Pangang',               N'Hoofdgerechten', 16.70),
    (N'Foe Yong Hai met kip',       N'Hoofdgerechten', 13.00),
    (N'Tjap Tjoy met kip',          N'Hoofdgerechten', 13.70),
    (N'Koe Low Yuk',                N'Hoofdgerechten', 14.90),
    (N'Gesneden kip met kerrysaus', N'Hoofdgerechten', 15.00),
    (N'Vanille-ijs met slagroom',   N'IJs',             4.50),
    (N'Dame blanche',               N'IJs',             6.00),
    (N'Gebakken banaan met ijs',    N'IJs',             6.00),
    (N'Sorbet',                     N'IJs',             6.00)
) AS p(Name, Category, Price)
JOIN Category c ON c.Name = p.Category;

INSERT INTO Wish (CategoryId, Text)
SELECT c.Id, w.Text
FROM (VALUES
    (N'Voorgerechten',  N'Zonder ui'),
    (N'Voorgerechten',  N'Extra pittig'),
    (N'Voorgerechten',  N'Saus apart'),
    (N'Nasi en bami',   N'Zonder ui'),
    (N'Nasi en bami',   N'Zonder ei'),
    (N'Nasi en bami',   N'Zonder ham'),
    (N'Nasi en bami',   N'Extra pittig'),
    (N'Hoofdgerechten', N'Zonder ui'),
    (N'Hoofdgerechten', N'Zonder taugé'),
    (N'Hoofdgerechten', N'Extra pittig'),
    (N'Hoofdgerechten', N'Niet pittig'),
    (N'Hoofdgerechten', N'Saus apart'),
    (N'IJs',            N'Zonder slagroom'),
    (N'IJs',            N'Aardbeiensaus'),
    (N'IJs',            N'Karamelsaus')
) AS w(Category, Text)
JOIN Category c ON c.Name = w.Category;
GO
