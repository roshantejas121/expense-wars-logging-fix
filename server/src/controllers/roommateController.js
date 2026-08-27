const { PrismaClient } = require('@prisma/client');
const { logger } = require('../logger');

const prisma = new PrismaClient();

exports.addRoommate = async (req, res) => {
    try {
        const roommate = await prisma.roommate.create({ data: { name: req.body.name } });
        logger.info('roommate_created', {
            requestId: req.requestId,
            roommateId: roommate.id
        });
        res.status(201).json(roommate);
    } catch (error) {
        logger.error('roommate_creation_failed', {
            requestId: req.requestId,
            error
        });
        res.status(500).json({ error: 'Unable to create roommate', requestId: req.requestId });
    }
};

exports.getRoommates = async (req, res) => {
    try {
        const roommates = await prisma.roommate.findMany();
        logger.info('roommates_listed', {
            requestId: req.requestId,
            count: roommates.length
        });
        res.json(roommates);
    } catch (error) {
        logger.error('roommates_list_failed', {
            requestId: req.requestId,
            error
        });
        res.status(500).json({ error: 'Unable to fetch roommates', requestId: req.requestId });
    }
};
