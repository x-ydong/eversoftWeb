<template>
  <div style="padding: 20px">
    <el-row :gutter="30">
      <el-col :span="16">
        <el-card>
          <div
            v-check-color="{
              curIndex,
              className: 'Dbtn',
              activeClass: 'active',
            }"
            class="btns"
          >
            <div
              class="Dbtn"
              @click="changeSelect(index)"
              v-for="(item, index) in tabs"
              :key="index"
            >
              {{ item }}
            </div>
          </div>
          <div>
            <p class="tit">销售简报</p>
            <el-row class="pad_row" :gutter="30">
              <el-col class="one_body" :span="12">
                <div>
                  <p class="icon_before">新增客户数</p>
                  <p>{{ form.customerNumber || 0 }}个</p>
                </div>
                <div>
                  <p class="icon_before">新增商机数</p>
                  <p>{{ form.chanceNumber || 0 }}个</p>
                </div>
                <div>
                  <p class="icon_before">订单金额</p>
                  <p>{{ form.orderAmount || 0 }}</p>
                </div>
              </el-col>
              <el-col class="one_body" :span="12">
                <div>
                  <p class="icon_before">新增跟进数</p>
                  <p>{{ form.followNumber || 0 }}个</p>
                </div>
                <div>
                  <p class="icon_before">新增订单数</p>
                  <p>{{ form.orderNumber || 0 }}个</p>
                </div>
                <div>
                  <p class="icon_before">回款金额</p>
                  <p>{{ form.receiveAmount || 0 }}</p>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <p>日历</p>
          <div style="height: 170px;    overflow: auto;">
            <el-calendar > </el-calendar>
          </div>
          <p>通知</p>
        </el-card>
      </el-col>
    </el-row>
    <el-row style="margin-top: 30px" :gutter="30">
      <el-col :span="16">
        <el-card>
          <p class="titles">订单排行榜</p>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column type="index" label="排行"> </el-table-column>
            <el-table-column prop="region" label="区域"> </el-table-column>
            <el-table-column prop="salesman" label="姓名"> </el-table-column>
            <el-table-column prop="orderAmount" label="订单金额">
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="titles row2_right">
            <p>目标</p>
            <div
              class="right_btn"
              v-checkbtn="{
                curIndex2,
                className: 'Bbtn',
                activeClass: 'active',
              }"
            >
              <div
                class="Bbtn"
                @click="selBtns(index)"
                v-for="(item, index) in btns"
                :key="index"
              >
                {{ item }}
              </div>
            </div>
          </div>
          <div id="echarts" ref="box"></div>
          <div class="bottom">
            <el-row style="text-align: center">
              <el-col :span="12">
                <span> 目标值：200 </span>
              </el-col>
              <el-col :span="12">
                <span> 完成值:40% </span>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { home } from "@/api/crm/index";
import checkColor from "./bgc";
import checkbtn from "./bgc2";

import * as echarts from "echarts";
export default {
  directives: {
    checkColor,
    checkbtn,
  },
  data() {
    return {
      curIndex2: 0,
      form: {},
      curIndex: 0,
      tableData: [],
      tabs: ["周", "月", "年"],
      btns: ["月", "季", "订单金额"],
    };
  },
  methods: {
    init() {
      const chartDom = this.$refs["box"];
      const myChart = echarts.init(chartDom);
      const option = {
        title: {
          text: "40%",
          left: "center",
          top: 100,
          textStyle: {
            color: "#1890fe",
          },
        },
        visualMap: {
          show: false,
        },
        series: [
          {
            type: "pie",
            //环形显示饼状图，实际上显示的是50-80之间的部分
            //上限不建议设置为100，echarts自带动画效果，设置为100动画效果很丑
            radius: ["50%", "80%"],
            center: ["50%", "50%"],
            data: [
              //itemSyle是单项的背景颜色设置。
              { value: 60, itemStyle: { color: "rgba(255, 57, 57, 1)" } },
              { value: 40, itemStyle: { color: "#f9e17e" } },
            ],
            label: {
              //将视觉引导图关闭
              show: false,
            },
            itemStyle: {
              //设置的是每项之间的留白
              borderWidth: 7,
              borderColor: "#fff",
            },
            // 初始化echarts的动画效果
            animationType: "scale",
            animationEasing: "elasticOut",
            animationDelay: function (idx) {
              return Math.random() * 200;
            },
          },
        ],
      };
      option && myChart.setOption(option);
    },
    changeSelect(index) {
      this.curIndex = index;
    },
    selBtns(index) {
      this.curIndex2 = index;
    },
  },
  mounted() {
    this.init();
  },
  created() {
    home().then((v) => {
      this.tableData = v.data.content.orderList;
      let data = JSON.parse(JSON.stringify(v.data.content));
      delete data.orderList;
      this.form = data;
      console.log(this.form);
    });
  },
};
</script>
<style lang="scss" scoped>
.active {
  background-color: #f9e17e !important;
  color: white;
}
>>> .el-card {
  height: 360px;
}
.btns {
  display: flex;
  > div {
    width: 80px;
    height: 40px;
    background-color: #f0f2f5;
    margin-left: 20px;
    cursor: pointer;
    text-align: center;
    line-height: 40px;
    font-weight: bold;
  }
}
.tit {
  margin-top: 30px;
  margin-bottom: 20px;
}
.one_body {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  height: 200px;
  > div {
    margin-left: 30px;
    widows: 100%;
    display: flex;
    justify-content: space-between;
  }
}
.icon_before {
  position: relative;
  &::before {
    position: absolute;
    left: -30px;
    content: "";
    display: inline-block;
    margin-right: 10px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background-color: #f9e17e;
  }
}
.pad_row {
  padding: 0px 30px 20px 30px;
}
.titles {
  margin-bottom: 15px;
}
.row2_right {
  display: flex;
  justify-content: space-between;
  > .right_btn {
    display: flex;
    > div {
      margin-left: 10px;
      background-color: #ccc;
      padding: 5px 15px 5px 15px;
      cursor: pointer;
    }
  }
}
#echarts {
  text-align: center;
  height: 250px;
}
</style>