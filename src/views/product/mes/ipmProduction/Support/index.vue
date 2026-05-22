<template>
  <div class="Support">
    <header>
      <div class="header_left">保障中心</div>
      <div class="header_right">
        <el-select
          class="TaskOneTopBut"
          style="width: 1.28rem; height: 0.47rem"
          v-model="typeid"
          filterable
          placeholder="请选择类别"
          @change="getList"
        >
          <el-option
            v-for="item in typeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>

        <el-select
          v-model="groupType"
          placeholder="请选择工艺类型"
          style="width: 1.2rem"
          @change="getMachineList"
        >
          <el-option
            v-for="item in groupTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>

        <el-select
          clearable
          v-model="param.machId"
          placeholder="请选择设备"
          value-key="id"
          style="width: 2.1rem"
          @change="getList(true)"
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
        <img src="@/assets/images/ipmProduction/set.png" alt="" />
      </div>
    </header>
    <main class="SupportCont_Bom">
      <div class="Cont_BomItem">
        <SupportBomOne
          :MachineActive="ReportMachine"
          :OneActive="OneMachine"
          @HeadClick="moduleClick"
        />
      </div>
      <div class="Cont_BomItem">
        <SupportBomTwo
          @HeadClick="moduleClick"
          :tabName="typeid"
          :tableList="tableList"
        />
      </div>
    </main>
  </div>
</template>

<script>
import crudmr from "@/api/base/machineR";
import { planQuery, TaskFinishe } from "@/api/base/upkeepTask.js";
import { queryAll } from "@/api/base/machine.js";
import SupportBomOne from "./module/SupportBomOne.vue";
import SupportBomTwo from "./module/SupportBomTwo.vue";
import OneClickWarrantyMaintenance from "./module/OneClickWarrantyMaintenance.vue";
import OneClickWarrantyUpkeepTask from "./module/OneClickWarrantyUpkeepTask.vue";
import { getWorkPre } from "@/api/base/machine.js";
import * as HomeApi from "@/api/ipmProduction/home.js";
export default {
  components: {
    SupportBomOne,
    SupportBomTwo,
  },
  data() {
    return {
      OneMachine: {},
      ReportMachine: {},
      typeList: [
        { id: 1, name: "保养" },
        { id: 0, name: "维修" },
      ],

      param: {
        current: 1,
        size: 10,
        states: ["REVIEWED"],
        machId: "",
      },

      tableList: [],
      //工艺类型
      groupTypeList: [
        {
          label: "印前",
          value: "PREPRESS",
          permissions: "planpre:begin",
        },
        {
          label: "切纸",
          value: "CUTTING",
          permissions: "plancut:begin",
        },
        {
          label: "印刷",
          value: "PRINT",
          permissions: "planprint:begin",
        },
        {
          label: "印后",
          value: "POSTPRINT",
          permissions: "planafter:begin",
        },
        {
          label: "成型",
          value: "FORMING",
          permissions: "molding:begin",
        },
      ],
      //选中工艺类型
      groupType: "PREPRESS",
      typeid: 1,
      machineList: [],
    };
  },
  created() {
    queryAll().then(async (res) => {
      this.machineList = res.data.content;
      if (res.data.content && res.data.content.length) {
        const workPre = await getWorkPre();
        if (workPre.success && workPre.data.content) {
          this.param.machId =
            workPre.data.content[0].machProcessList &&
            workPre.data.content[0].machProcessList.length
              ? workPre.data.content[0].machProcessList[0].machId
              : "";
        }
        this.OneMachine = res.data.content[0];
      }
    });
    this.getList();
  },
  methods: {
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType);
      this.machineList = res.data.content;
      this.param.machId = null;
    },

    async getList(isChange) {
      if (this.typeid == 1) {
        const res = await planQuery({
          ...this.param,
          machineId: this.param.machId,
        });
        this.totalPages = res.data.totalPages;
        if (isChange) {
          this.tableList = [];
        }
        for (let item of res.data.content) {
          if (
            item.maintenanceTaskDetailsDtoList &&
            item.maintenanceTaskDetailsDtoList.length
          ) {
            this.tableList.push(...item.maintenanceTaskDetailsDtoList);
          }
        }
      } else {
        const res = await crudmr.list(this.param);
        if (isChange) {
          this.tableList = [];
        }
        this.totalPages = res.data.totalPages;
        this.tableList = res.data.content;
        if (res.data.content && res.data.content.length) {
          this.ReportMachine = res.data.content[0];
        }
      }
    },

    moduleClick(val, param) {
      if (val === "一键报修" && this.typeid === 0) {
        this.layerId = this.$layer.iframe({
          content: {
            content: OneClickWarrantyMaintenance,
            parent: this,
            data: {
              layerId: this.layerId,
              machList: this.machineList,
            },
          },
          area: ["11rem", "6.5rem"],
          title: "一键报修申请",
          shade: true,
          shadeClose: false,
          // offset: iframeLocation(1100, 650),
          offset: "auto",
          resize: false,
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          end: () => {},
        });
      }

      if (val === "一键报修" && this.typeid === 1) {
        if (!this.param.machId) {
          this.$message.warning("请选择设备");
          return;
        }
        this.layerId = this.$layer.iframe({
          content: {
            content: OneClickWarrantyUpkeepTask,
            parent: this,
            data: {
              layerId: this.layerId,
              machList: this.machineList,
              machId: this.param.machId,
              // Detailsid: this.OneMachine.id,
            },
          },
          area: ["11rem", "6.5rem"],
          title: "保养",
          shade: true,
          shadeClose: false,
          // offset: iframeLocation(1100, 650),
          offset: "auto",
          resize: false,
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          end: () => {
            // this.TypeTab();
          },
        });
      }

      if (val == "完成按钮") {
        if (this.typeid === 0) {
          crudmr.finish(param.id).then((res) => {
            if (res.success) {
              this.$message.success("完成成功！");
              this.getList();
            }
          });
        }
        if (this.typeid === 1) {
          TaskFinishe(param.id).then((res) => {
            if (res.success) {
              this.$message.success("完成成功！");
              this.getList();
            }
          });
        }
      }

      if (val == "触底加载") {
        if (!this.totalPages || this.param.current >= this.totalPages) {
          return;
        }
        this.param.current++;
        this.getList();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.Support {
  width: 100%;
  height: 100%;
  padding: 0.15rem 0.22rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem 0;
  header {
    width: 100%;
    height: 0.7rem;
    flex-shrink: 0;
    padding: 0 0.2rem;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .header_left {
      font-weight: bold;
      font-size: 0.3rem;
      color: #1d2129;
      white-space: nowrap;
    }
    .header_right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0 0.2rem;
      ::v-deep.el-input__inner {
        height: 0.47rem;
        padding: 0 0.2rem;
        border-radius: 0.3rem;
        font-weight: bold;
        font-size: 0.22rem;
        color: #1d2129;
        background: #ebeef4;
      }
      .el-input {
        ::v-deep.el-input__inner {
          padding: 0 0.2rem 0 0.4rem;
        }
      }
      .el-select {
        ::v-deep.el-input__inner {
          padding: 0 0.4rem 0 0.3rem;
        }
        ::v-deep.el-select__caret {
          font-size: 0.3rem;
          line-height: 0.4rem;
        }
      }
      img {
        width: 0.47rem;
        height: 0.47rem;
        cursor: pointer;
      }
    }
  }
  // main {
  //   width: 100%;
  //   flex-grow: 1;
  //   background-color: skyblue;
  // }

  .SupportCont_Bom {
    width: 100%;
    height: calc(100% - 0.85rem);
    display: flex;
    justify-content: space-between;

    .Cont_BomItem {
      width: 9.28rem;
      height: 100%;
      background: #fff;
    }
  }
}
</style>
