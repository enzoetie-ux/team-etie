const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, "data.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify({
            name: "TEAM ETIE",
            description: "La vitesse. La passion. La victoire.",
            announcements: [],
            news: [],
            drivers: []
        }, null, 2)
    );
}

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(express.static(__dirname));

app.use(
    "/uploads",
    express.static(UPLOAD_DIR)
);

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOAD_DIR);
    },

    filename: function (req, file, cb) {

        const extension =
            path.extname(file.originalname)
            .toLowerCase() || ".jpg";

        const name =
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 10) +
            extension;

        cb(null, name);
    }
});

const upload = multer({
    storage: storage,

    limits: {
        fileSize: 15 * 1024 * 1024
    }
});

function readData() {

    try {

        return JSON.parse(
            fs.readFileSync(
                DATA_FILE,
                "utf8"
            )
        );

    } catch (error) {

        return {
            name: "TEAM ETIE",
            description:
                "La vitesse. La passion. La victoire.",
            announcements: [],
            news: [],
            drivers: []
        };
    }
}

function writeData(data) {

    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(
            data,
            null,
            2
        )
    );
}

function createId() {

    return Date.now().toString() +
        Math.random()
            .toString(36)
            .substring(2, 8);
}


/* =========================
   INFOS DU SITE
========================= */

app.get("/api/settings", (req, res) => {

    const data = readData();

    res.json({
        name: data.name,
        description: data.description
    });
});


app.post("/api/settings", (req, res) => {

    const data = readData();

    const name =
        String(req.body.name || "")
        .trim();

    const description =
        String(req.body.description || "")
        .trim();

    if (!name) {

        return res.status(400).json({
            error: "Nom manquant"
        });
    }

    data.name = name;

    data.description =
        description ||
        "La vitesse. La passion. La victoire.";

    writeData(data);

    res.json({
        success: true
    });
});


/* =========================
   TOUTES LES DONNÉES
========================= */

app.get("/api/data", (req, res) => {

    const data = readData();

    res.json(data);
});


/* =========================
   PHOTO
========================= */

app.post(
    "/api/upload",
    upload.single("photo"),
    (req, res) => {

        if (!req.file) {

            return res.status(400).json({
                error: "Aucune photo"
            });
        }

        const url =
            "/uploads/" +
            req.file.filename;

        res.json({
            success: true,
            url: url
        });
    }
);


/* =========================
   ANNONCE
========================= */

app.post(
    "/api/announcements",
    (req, res) => {

        const data = readData();

        const title =
            String(req.body.title || "")
            .trim();

        const text =
            String(req.body.text || "")
            .trim();

        const photo =
            String(req.body.photo || "")
            .trim();

        const releaseAt =
            Number(req.body.releaseAt);


        if (!title || !text) {

            return res.status(400).json({
                error: "Titre ou texte manquant"
            });
        }


        if (
            !Number.isFinite(releaseAt)
        ) {

            return res.status(400).json({
                error: "Date invalide"
            });
        }


        const announcement = {

            id: createId(),

            title: title,

            text: text,

            photo: photo,

            releaseAt: releaseAt,

            createdAt: Date.now()
        };


        data.announcements.unshift(
            announcement
        );

        writeData(data);


        res.json({
            success: true,
            announcement:
                announcement
        });
    }
);


/* =========================
   ACTUALITÉ
========================= */

app.post(
    "/api/news",
    (req, res) => {

        const data = readData();

        const title =
            String(req.body.title || "")
            .trim();

        const text =
            String(req.body.text || "")
            .trim();

        const photo =
            String(req.body.photo || "")
            .trim();


        if (!title || !text) {

            return res.status(400).json({
                error: "Titre ou texte manquant"
            });
        }


        const item = {

            id: createId(),

            title: title,

            text: text,

            photo: photo,

            createdAt: Date.now()
        };


        data.news.unshift(item);

        writeData(data);


        res.json({
            success: true,
            news: item
        });
    }
);


/* =========================
   PILOTE
========================= */

app.post(
    "/api/drivers",
    (req, res) => {

        const data = readData();

        const name =
            String(req.body.name || "")
            .trim();

        const number =
            String(req.body.number || "")
            .trim();

        const kart =
            String(req.body.kart || "")
            .trim();

        const photo =
            String(req.body.photo || "")
            .trim();


        if (
            !name ||
            !number ||
            !kart
        ) {

            return res.status(400).json({
                error: "Informations manquantes"
            });
        }


        const driver = {

            id: createId(),

            name: name,

            number: number,

            kart: kart,

            photo: photo,

            createdAt: Date.now()
        };


        data.drivers.push(driver);

        writeData(data);


        res.json({
            success: true,
            driver: driver
        });
    }
);


/* =========================
   SUPPRESSION ANNONCE
========================= */

app.delete(
    "/api/announcements/:id",
    (req, res) => {

        const data = readData();

        data.announcements =
            data.announcements.filter(
                item =>
                    item.id !== req.params.id
            );

        writeData(data);

        res.json({
            success: true
        });
    }
);


/* =========================
   SUPPRESSION ACTUALITÉ
========================= */

app.delete(
    "/api/news/:id",
    (req, res) => {

        const data = readData();

        data.news =
            data.news.filter(
                item =>
                    item.id !== req.params.id
            );

        writeData(data);

        res.json({
            success: true
        });
    }
);


/* =========================
   SUPPRESSION PILOTE
========================= */

app.delete(
    "/api/drivers/:id",
    (req, res) => {

        const data = readData();

        data.drivers =
            data.drivers.filter(
                item =>
                    item.id !== req.params.id
            );

        writeData(data);

        res.json({
            success: true
        });
    }
);


/* =========================
   ROUTE PRINCIPALE
========================= */

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "index.html"
        )
    );
});


app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `TEAM ETIE lancé sur le port ${PORT}`
        );

    }
);