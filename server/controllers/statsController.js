import mongoose from "mongoose";
import * as z from "zod";
import { Transaction } from "../models/Transaction.js";
import { Category } from "../models/Category.js";
import { Limit } from "../models/Limit.js";
import { monthAndYearSchema } from "../schemas/monthAndYearSchema.js";



export async function getChartData(req, res) {
    const result = monthAndYearSchema.safeParse(req.query);

    if (!result.success) {
        return res.status(400).json({ success: false, error: z.flattenError(result.error) });
    }

    let { month, year } = result.data;
    const today = new Date();

    if (!month) {
        month = today.getMonth();
    }

    if (!year) {
        year = today.getFullYear();
    }

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 1);

    let transactions;
    let uncategorized;

    try {
        transactions = await Category.aggregate([
            {
                $lookup: {
                    from: "transactions",
                    let: { categoryId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$category_id", "$$categoryId"] },
                                        { $gte: ["$date", startDate] },
                                        { $lt: ["$date", endDate] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: "transactions"
                }
            },
            {
                $project: {
                    name: 1,
                    color: 1,
                    total: { $sum: "$transactions.value" }
                }
            }
        ]);

        uncategorized = await Transaction.aggregate([
            {
                $match: {
                    date: { $gte: startDate, $lt: endDate }
                }
            },
            {
                $lookup: {
                    from: "categories",
                    localField: "category_id",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $match: {
                    category: { $size: 0 }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$value" }
                }
            },
            {
                $project: {
                    _id: 0,
                    name: "Bez kategorii",
                    color: "#cccccc",
                    total: 1
                }
            }
        ]);

    }
    catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, error: "A database error has occurred" });
    }

    let results = [...transactions];

    if (uncategorized.length) {
        results.push(uncategorized[0]);
    }


    const totalMonth = results.reduce(
        (sum, r) => sum + Math.abs(r.total),
        0
    );


    results = results.map(r => ({
        ...r,
        percentage: totalMonth === 0
            ? 0
            : +(Math.abs(r.total) / totalMonth * 100).toFixed(2)
    }));


    results.sort((a, b) => Math.abs(b.total) - Math.abs(a.total));
    return res.json({ success: true, data: results });
};
