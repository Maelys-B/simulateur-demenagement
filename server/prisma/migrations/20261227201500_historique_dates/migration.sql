-- CreateTable
CREATE TABLE `historique_dates` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `demenagement_id` INTEGER NOT NULL,
    `ancienne_date` DATE NULL,
    `nouvelle_date` DATE NULL,
    `date_modification` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `historique_dates_demenagement_id_idx`(`demenagement_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Trigger ajouté à la main : schema.prisma ne sait pas décrire un trigger.
-- Garde une trace après chaque modification, seulement si la date a changé.
-- <=> compare deux valeurs même si l'une est NULL (contrairement à =)
CREATE TRIGGER apres_modif_date
AFTER UPDATE ON demenagements
FOR EACH ROW
BEGIN
  IF NOT (OLD.date_demenagement <=> NEW.date_demenagement) THEN
    INSERT INTO historique_dates (demenagement_id, ancienne_date, nouvelle_date)
    VALUES (NEW.id, OLD.date_demenagement, NEW.date_demenagement);
  END IF;
END;
