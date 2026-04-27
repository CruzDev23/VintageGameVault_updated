const Subscription = require('../../models/subscription');

const subscribe = async (req, res) => {
    try {
        const email = (req.body?.email || '').trim().toLowerCase();

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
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

const unsubscribe = async (req, res) => {
    try {
        const email = (req.body?.email || '').trim().toLowerCase();
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const deleted = await Subscription.findOneAndDelete({ email });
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
    unsubscribe
};