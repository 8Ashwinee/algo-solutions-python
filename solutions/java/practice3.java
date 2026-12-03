// Problem: Best Time to Buy and Sell Stock
// Source: https://leetcode.com/problems/best-time-to-buy-and-sell-stock/
// Difficulty: Easy
// Note: Track the minimum price seen so far and update maximum profit in a single pass

class Solution {
    public int maxProfit(int[] prices) {
        if (prices == null || prices.length == 0) {
            return 0;
        }

        int minPrice = prices[0];
        int maxProfit = 0;

        for (int i = 1; i < prices.length; i++) {
            if (prices[i] < minPrice) {
                minPrice = prices[i];
            } else {
                int profit = prices[i] - minPrice;
                if (profit > maxProfit) {
                    maxProfit = profit;
                }
            }
        }

        return maxProfit;
    }
}

