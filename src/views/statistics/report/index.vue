<template>
  <div>
    <el-container>
      <el-aside width="auto" style="background-color: #ffffff">
        <el-radio-group v-model="isCollapse" style="margin-bottom: 20px">
          <el-radio-button :label="false">展开</el-radio-button>
          <el-radio-button :label="true">收起</el-radio-button>
        </el-radio-group>
        <el-menu
          unique-opened
          @select="handleSelect"
          style="height: 90vh"
          :collapse="isCollapse"
          class="el-menu-vertical-demo"
        >
          <el-submenu index="1" v-permission="['admin', 'report:prod']">
            <template slot="title"
              ><i class="el-icon-s-order"></i><span slot="title">业务报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in sa"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>

          <el-submenu index="2" v-permission="['admin', 'report:business']">
            <template slot="title"
              ><i class="el-icon-s-marketing"></i
              ><span slot="title">生产报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in mes"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>

          <el-submenu index="3" v-permission="['admin', 'report:store']">
            <template slot="title"
              ><i class="el-icon-s-data"></i><span slot="title">库存报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in st"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>

          <el-submenu index="4" v-permission="['admin', 'report:customer']">
            <template slot="title"
              ><i class="el-icon-coin"></i><span slot="title">账款报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in arap"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>

          <el-submenu index="6" v-permission="['admin', 'report:customer']">
            <template slot="title"
              ><i class="el-icon-user-solid"></i
              ><span slot="title">人事报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in hr"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>

          <el-submenu index="5" v-permission="['admin', 'report:other']">
            <template slot="title"
              ><i class="el-icon-pie-chart"></i
              ><span slot="title">其他报表</span></template
            >
            <el-menu-item-group>
              <el-menu-item
                v-for="item in other"
                :key="item.id"
                :index="item.id"
                @click="handleClick(item.reportId, item.name)"
                >{{ item.name }}</el-menu-item
              >
            </el-menu-item-group>
          </el-submenu>
        </el-menu>
      </el-aside>

      <el-container>
        <el-main>
          <!-- <reportContent
            v-if="reload"
            :templateId="templateId"
          /> -->
          <component
            v-bind:is="whichcomp"
            v-if="reload"
            :templateId="templateId"
            :title="title"
          ></component>
          <component v-bind:is="cost" v-if="costshow"></component>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import reportContent from "./reportContent";
import cost from "../cost/index.vue";
import * as commonApi from "@/api/common";
import { isAdmin } from "@/utils/permission";
export default {
  components: {
    reportContent,
    cost,
  },
  data() {
    return {
      costshow: false,
      templateId: "",
      factory: localStorage.getItem("factory"),
      sa: [],
      mes: [],
      st: [],
      arap: [],
      other: [],
      hr: [],
      reload: false,
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      isCollapse: false,
      whichcomp: "reportContent",
      cost: "cost",
      title: "",
      permission: [],
    };
  },
  methods: {
    handleSelect(index) {
      //console.log(index);
    },
    fetchNavMenu() {
      let params = {
        factory: this.factory,
      };
      commonApi
        .getReportList(params)
        .then((res) => {
          if (res.success) {
            this.sa = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_SA";
              }
              return (
                item.module === "REPORT_SA" && this.permission.includes(item.reportId)
              );
            });

            this.mes = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_MES";
              }
              return (
                item.module === "REPORT_MES" && this.permission.includes(item.reportId)
              );
            });
            this.st = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_ST";
              }
              return (
                item.module === "REPORT_ST" && this.permission.includes(item.reportId)
              );
            });

            this.arap = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_ARAP";
              }
              return (
                item.module === "REPORT_ARAP" && this.permission.includes(item.reportId)
              );
            });

            this.other = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_OTHER";
              }
              return (
                item.module === "REPORT_OTHER" && this.permission.includes(item.reportId)
              );
            });

            this.hr = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_HR";
              }
              return (
                item.module === "REPORT_HR" && this.permission.includes(item.reportId)
              );
            });

            if (isAdmin() || this.permission.includes("report:otherLibraryOfAge")) {
              this.other.push({ module: "REPORT_OTHER", name: "库龄报表" });
            }
          }
        })
        .catch(() => {});
    },
    handleClick(val, name) {
      this.reload = false;
      this.$nextTick(function () {
        this.templateId = val;
        this.title = name;
        this.reload = true;
      });

      this.costshow = false;
      if (!val) {
        this.$nextTick(function () {
          this.reload = false;
          this.costshow = true;
        });
      }
    },
    isPermissionKey() {
      try {
        this.permission = JSON.parse(sessionStorage.getItem("permission"));
      } catch (error) {
        console.log(JSON.parse(sessionStorage.getItem("permission")));
        this.permission = [];
      }
    },
  },
  mounted() {
    this.fetchNavMenu();
    this.isPermissionKey();
  },
};
</script>
<style lang="scss" scoped>
.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
  min-height: 400px;
}
</style>
