<template>
  <div
    class="top"
    style="
      height: 0.79rem;
      width: 100%;
      position: fixed;
      top: 0;
      background-color: #050b23;
    "
  >
    <div class="left">
      <div v-show="getLunarDay.dateStr">农历{{ getLunarDay.dateStr }}</div>
    </div>
    <div class="Top_title">{{ room }}</div>

    <div class="left" style="justify-content: flex-end">
      <div>{{ time }}</div>
      <div>{{ currentWeekday }}</div>
      <div style="width: 1rem; margin-right: 0">{{ HMS }}</div>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import { getLunar } from "chinese-lunar-calendar";
import * as Api from "@/api/common";
export default {
  props: {
    room: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      time: "",
      temperatureData: null,
      currentWeekday: "",
      HMS: "",
      TEMPERATURE: window.TEMPERATURE,
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      date: new Date().getDate(),
      getLunarDay: "",
      TimeStamp: null,
    };
  },

  created() {
    this.getTime();
    setInterval(() => {
      this.getTime();
    }, window.KANBANTIME);
  },
  methods: {
    /**
     * 获取table数据
     */
    getTime() {
      this.TimeStamp = new Date();
      this.time = moment(this.TimeStamp).format("YYYY/MM/DD");
      this.HMS = moment(this.TimeStamp).format("HH:mm:ss");
      this.year = new Date().getFullYear();
      this.month = new Date().getMonth() + 1;
      this.date = new Date().getDate();
      this.getCurrentWeekday();
      return;
      Api.getSystemNowTimeStamp()
        .then((res) => {
          if (res.success) {
          }
        })
        .catch(() => {})
        .finally(() => {});
    },
    getCurrentWeekday() {
      // 获取农历
      this.getLunarDay = getLunar(this.year, this.month, this.date);
      const weekdays = [
        "星期日",
        "星期一",
        "星期二",
        "星期三",
        "星期四",
        "星期五",
        "星期六",
      ];
      const now = new Date(this.TimeStamp);
      this.currentWeekday = weekdays[now.getDay()];
    },
  },
};
</script>

<style lang="scss" scoped>
.top {
  position: relative;
  display: flex;
  padding: 0.14rem 0.2rem 2%;
  height: 0.79rem;
  background: url("~@/assets/images/KanBan/KanBan_Top@2x.png") no-repeat;
  background-size: 100% auto;
  background-position: center top;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  .Top_title {
    // font-size: 36px;
    font-size: 0.34rem;
    color: #fff;
    font-weight: bold;
    margin-top: 0.14rem;
    letter-spacing: 0.17rem;
    text-shadow: 0 0.02rem 0px #00508f, 0 0 0.1rem rgba(130, 201, 255, 0.51);
    background: linear-gradient(90deg);
  }

  .left {
    width: 25%;
    display: flex;
    // justify-content: space-between;
    align-items: center;
    div {
      font-size: 0.2rem;
      font-weight: 700;
      color: #99e0ff;
      letter-spacing: 0.02rem;
      // margin-right: 10px;
      margin-right: 0.2rem;
      background: linear-gradient(90deg);
    }
  }
}
</style>
