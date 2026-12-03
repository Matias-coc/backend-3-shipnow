import deliveryRepository from '../repositories/delivery.repository.js';
import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';
import { createError } from '../errors/apiResponse.js';
import { ERROR_CODES } from '../errors/errorDictionary.js';
import { USER_ROLES, DRIVER_STATUS } from '../constants/index.js';
import { parsePagination, buildPagination, parseEnumFilter, parseIdFilter, compactFilter } from '../utils/query.utils.js';

const getAllDeliveries = async (query = {}) => {
    const { page, limit, skip } = parsePagination(query);
    const filter = compactFilter({
        status: parseEnumFilter(query.status, Object.values(DRIVER_STATUS), ERROR_CODES.INVALID_DELIVERY_STATUS),
        driver: parseIdFilter(query.driver),
    });

    const { items, total } = await deliveryRepository.getAll({ filter, skip, limit });
    return { items, pagination: buildPagination({ page, limit, total }) };
};

const getDeliveryById = async (id) => {
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) {
        throw createError(ERROR_CODES.DELIVERY_NOT_FOUND);
    }
    return delivery;
};

const getDeliveryTracking = async (id) => {
    const delivery = await getDeliveryById(id);
    const { order, driver } = delivery;

    return {
        deliveryId: delivery._id,
        status: delivery.status,
        priority: delivery.priority,
        notes: delivery.notes,
        assignedAt: delivery.createdAt,
        lastUpdate: delivery.updatedAt,
        order: order
            ? { id: order._id, deliveryAddress: order.deliveryAddress, hasProof: Boolean(order.proof) }
            : null,
        driver: driver
            ? { id: driver._id, name: `${driver.firstName} ${driver.lastName}` }
            : null,
    };
};

const createDelivery = async (data) => {
    const { order, driver, priority, notes } = data;

    if (!order || !driver) {
        throw createError(ERROR_CODES.VALIDATION_ERROR);
    }
    const orderFound = await orderRepository.getById(order);
    if (!orderFound) {
        throw createError(ERROR_CODES.ORDER_NOT_FOUND);
    }
    const userFound = await userRepository.getById(driver);
    if (!userFound) {
        throw createError(ERROR_CODES.USER_NOT_FOUND);
    }
    if (userFound.role !== USER_ROLES.DRIVER) {
        throw createError(ERROR_CODES.INVALID_DRIVER);
    }
    if (!userFound.isAvailable) {
        throw createError(ERROR_CODES.DRIVER_NOT_AVAILABLE);
    }
    const deliveryFound = await deliveryRepository.getByOrder(order);
    if (deliveryFound) {
        throw createError(ERROR_CODES.DELIVERY_ALREADY_ASSIGNED);
    }
    return await deliveryRepository.create({ order, driver, priority, notes });
};

const updateDeliveryStatus = async (id, status) => {
    if (!Object.values(DRIVER_STATUS).includes(status)) {
        throw createError(ERROR_CODES.INVALID_DELIVERY_STATUS);
    }
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) {
        throw createError(ERROR_CODES.DELIVERY_NOT_FOUND);
    }
    const updatedDelivery = await deliveryRepository.updateStatus(id, status);
    return updatedDelivery;
};

const deleteDelivery = async (id) => {
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) {
        throw createError(ERROR_CODES.DELIVERY_NOT_FOUND);
    }
    return await deliveryRepository.remove(id);
};

export default { getAllDeliveries, getDeliveryById, getDeliveryTracking, createDelivery, updateDeliveryStatus, deleteDelivery };