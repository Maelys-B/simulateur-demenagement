-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(190) NOT NULL,
    `mot_de_passe` VARCHAR(255) NOT NULL,
    `nom` VARCHAR(255) NULL,
    `date_creation` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `demenagements` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `nom` VARCHAR(255) NOT NULL,
    `date_demenagement` DATE NULL,
    `type_profil` VARCHAR(50) NULL,
    `distance_km` INTEGER NULL,
    `etage` INTEGER NULL,
    `ascenseur` BOOLEAN NULL DEFAULT false,
    `parking` BOOLEAN NULL DEFAULT false,
    `nb_personnes` INTEGER NULL DEFAULT 1,
    `formule` VARCHAR(20) NULL DEFAULT 'economique',
    `melanger_cartons` BOOLEAN NULL DEFAULT false,
    `date_creation` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `demenagements_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pieces` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `demenagement_id` INTEGER NOT NULL,
    `nom` VARCHAR(255) NOT NULL,

    INDEX `pieces_demenagement_id_idx`(`demenagement_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `objets_inventaire` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `piece_id` INTEGER NOT NULL,
    `nom` VARCHAR(255) NOT NULL,
    `volume` DECIMAL(6, 3) NULL,
    `quantite` INTEGER NULL DEFAULT 1,
    `type` VARCHAR(20) NULL DEFAULT 'meuble',
    `carton` VARCHAR(20) NULL,

    INDEX `objets_inventaire_piece_id_idx`(`piece_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `objets_personnels` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `nom` VARCHAR(255) NOT NULL,
    `volume` DECIMAL(6, 3) NULL,
    `type` VARCHAR(20) NULL DEFAULT 'meuble',
    `carton` VARCHAR(20) NULL,

    INDEX `objets_personnels_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `checklist_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `demenagement_id` INTEGER NOT NULL,
    `titre` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `date_limite` DATE NULL,
    `type` VARCHAR(50) NULL DEFAULT 'demarche',
    `complete` BOOLEAN NULL DEFAULT false,

    INDEX `checklist_items_demenagement_id_idx`(`demenagement_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
