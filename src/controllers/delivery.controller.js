import deliveryService from '../services/delivery.service.js';
import { successResponse } from '../errors/apiResponse.js';

const getDeliveries = async (req, res, next) => {
    try {
        const { items, pagination } = await deliveryService.getAllDeliveries(req.query);
        successResponse(res, { message: 'Lista de entregas', payload: items, pagination });
    } catch (error) {
        next(error);
    }
};

const getDelivery = async (req, res, next) => {
    try {
        const { did } = req.params;
        const delivery = await deliveryService.getDeliveryById(did);
        successResponse(res, { message: 'Entrega encontrada', payload: delivery });
    } catch (error) {
        next(error);
    }
};

const getDeliveryTracking = async (req, res, next) => {
    try {
        const { did } = req.params;
        const tracking = await deliveryService.getDeliveryTracking(did);
        successResponse(res, { message: 'Seguimiento de la entrega', payload: tracking });
    } catch (error) {
        next(error);
    }
};

const createDelivery = async (req, res, next) => {
    try {
        const delivery = await deliveryService.createDelivery(req.body);
        successResponse(res, { statusCode: 201, message: 'Entrega creada', payload: delivery });
    } catch (error) {
        next(error);
    }
};

const updateDeliveryStatus = async (req, res, next) => {
    try {
        const { did } = req.params;
        const { status } = req.body;
        const delivery = await deliveryService.updateDeliveryStatus(did, status);
        successResponse(res, { message: 'Estado de entrega actualizado', payload: delivery });
    } catch (error) {
        next(error);
    }
};

const deleteDelivery = async (req, res, next) => {
    try {
        const { did } = req.params;
        const delivery = await deliveryService.deleteDelivery(did);
        successResponse(res, { message: 'Entrega eliminada', payload: delivery });
    } catch (error) {
        next(error);
    }
};

export default { getDeliveries, getDelivery, getDeliveryTracking, createDelivery, updateDeliveryStatus, deleteDelivery };