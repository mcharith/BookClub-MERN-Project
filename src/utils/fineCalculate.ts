export const calculateFine = (dueDate: Date): number => {
    const finePerHour = 0.1;
    const now = new Date();

    if (now > dueDate) {
        const lateHours = Math.ceil((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60));
        return lateHours * finePerHour;
    }

    return 0;
};