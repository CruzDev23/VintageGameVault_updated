const Subscription = require('../../models/subscription');

const normalizeEmail = (email) => (email || '').trim().toLowerCase();

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

const subscribe = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        const alreadySubscribed = await Subscription.exists({ email });
        if (alreadySubscribed) {
            return res.status(409).json({ message: 'Email is already subscribed' });
        }

        const subscription = await Subscription.create({ email });

        return res.status(201).json({
            message: 'Subscription created successfully',
            subscription
        });
    } catch (error) {
        console.error('Subscription error:', error);
        return res.status(500).json({ message: 'Error creating subscription' });
    }
};

const getSubscriptions = async (_req, res) => {
    try {
        const subscriptions = await Subscription.find().sort({ createdAt: -1 });
        return res.status(200).json(subscriptions);
    } catch (error) {
        console.error('Get subscriptions error:', error);
        return res.status(500).json({ message: 'Error retrieving subscriptions' });
    }
};

const getSubscriptionById = async (req, res) => {
    try {
        const { id } = req.params;
        const subscription = await Subscription.findById(id);

        if (!subscription) {
            return res.status(404).json({ message: 'Subscription not found' });
        }

        return res.status(200).json(subscription);
    } catch (error) {
        console.error('Get subscription by ID error:', error);
        return res.status(500).json({ message: 'Error retrieving subscription' });
    }
};

const updateSubscription = async (req, res) => {
    try {
        const { id } = req.params;
        const email = normalizeEmail(req.body?.email);

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        const existingSubscription = await Subscription.findOne({ email, _id: { $ne: id } });
        if (existingSubscription) {
            return res.status(409).json({ message: 'Email is already subscribed' });
        }

        const updated = await Subscription.findByIdAndUpdate(
            id,
            { email },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: 'Subscription not found' });
        }

        return res.status(200).json({
            message: 'Subscription updated successfully',
            subscription: updated
        });
    } catch (error) {
        console.error('Update subscription error:', error);
        return res.status(500).json({ message: 'Error updating subscription' });
    }
};

const unsubscribe = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Subscription.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: 'Subscription not found' });
        }
        return res.status(200).json({ message: 'Subscription deleted successfully' });
    } catch (error) {
        console.error('Unsubscribe error:', error);
        return res.status(500).json({ message: 'Error deleting subscription' });
    }
};

module.exports = {
    subscribe,
    getSubscriptions,
    getSubscriptionById,
    updateSubscription,
    unsubscribe
};