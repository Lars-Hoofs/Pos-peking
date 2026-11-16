SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
GO

CREATE TABLE Staff (
    Id       int IDENTITY PRIMARY KEY,
    Name     nvarchar(40) NOT NULL UNIQUE,
    Role     tinyint NOT NULL CHECK (Role IN (1, 2)),
    CodeHash varchar(100) NOT NULL
);

CREATE TABLE DiningTable (
    Id   int IDENTITY PRIMARY KEY,
    Name nvarchar(10) NOT NULL UNIQUE
);

CREATE TABLE Category (
    Id        int IDENTITY PRIMARY KEY,
    Name      nvarchar(40) NOT NULL UNIQUE,
    SortOrder int NOT NULL
);

CREATE TABLE Product (
    Id         int IDENTITY PRIMARY KEY,
    Name       nvarchar(80) NOT NULL UNIQUE,
    CategoryId int NOT NULL REFERENCES Category(Id),
    Price      decimal(6,2) NOT NULL CHECK (Price >= 0)
);

CREATE TABLE Wish (
    Id         int IDENTITY PRIMARY KEY,
    CategoryId int NOT NULL REFERENCES Category(Id),
    Text       nvarchar(50) NOT NULL,
    UNIQUE (CategoryId, Text)
);

CREATE TABLE TableOrder (
    Id            int IDENTITY PRIMARY KEY,
    DiningTableId int NOT NULL REFERENCES DiningTable(Id),
    OpenedAt      datetime2 NOT NULL,
    ClosedAt      datetime2 NULL
);

CREATE UNIQUE INDEX UQ_TableOrder_OneOpenOrderPerTable
    ON TableOrder(DiningTableId)
    WHERE ClosedAt IS NULL;

CREATE TABLE Ticket (
    Id           int IDENTITY PRIMARY KEY,
    TableOrderId int NOT NULL REFERENCES TableOrder(Id),
    CreatedAt    datetime2 NOT NULL,
    DoneAt       datetime2 NULL
);

CREATE TABLE OrderLine (
    Id           int IDENTITY PRIMARY KEY,
    TableOrderId int NOT NULL REFERENCES TableOrder(Id),
    LineNumber   int NOT NULL,
    ProductId    int NOT NULL REFERENCES Product(Id),
    Quantity     int NOT NULL CHECK (Quantity BETWEEN 1 AND 99),
    UnitPrice    decimal(6,2) NOT NULL CHECK (UnitPrice >= 0),
    Note         nvarchar(100) NULL,
    TicketId     int NULL REFERENCES Ticket(Id),
    UNIQUE (TableOrderId, LineNumber)
);

CREATE TABLE OrderLineWish (
    OrderLineId int NOT NULL REFERENCES OrderLine(Id) ON DELETE CASCADE,
    WishId      int NOT NULL REFERENCES Wish(Id),
    PRIMARY KEY (OrderLineId, WishId)
);
GO
