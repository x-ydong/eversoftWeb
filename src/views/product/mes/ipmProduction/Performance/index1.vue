<template>
  <div class="Performance">
    <header>
      <div class="header_left">绩效中心</div>
      <div class="header_right">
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
          v-model="machineData"
          placeholder="请选择设备"
          value-key="id"
          style="width: 2.1rem"
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item"
          >
          </el-option>
        </el-select>
        <img src="@/assets/images/ipmProduction/set.png" alt="" />
      </div>
    </header>
    <main></main>
  </div>
</template>

<script>
import * as HomeApi from "@/api/ipmProduction/home.js";
import { buttonDataPermission } from "@/utils/permission";
export default {
  data() {
    return {
      //选中工艺类型
      groupType: "",
      //选择设备
      machineData: {},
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
      //对应工序下设备
      machineList: [],
    };
  },
  created() {
    this.initGroup();
  },
  methods: {
    // 根据权限过滤工艺类型,获取默认选中设备
    initGroup() {
      this.groupTypeList = buttonDataPermission(
        this.groupTypeList,
        "permissions"
      );
      if (this.groupTypeList.length) {
        const activeGroup = localStorage.getItem(`checkGroup`);
        const row = this.groupTypeList.find(
          (item) => item.value == activeGroup
        );
        if (activeGroup && row) {
          this.groupType = row.value;
          this.getMachineList();
        } else {
          this.groupType = this.groupTypeList[0].value;
          this.getMachineList();
        }
      }
    },
    // 根据工艺类型获取设备
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType);
      if (res.success) {
        this.machineList = res.data.content;
        if (this.machineList.length) {
          const defaultMach = localStorage.getItem(`checkMachId`);
          const row = this.machineList.find((item) => item.id == defaultMach);
          if (row) {
            this.machineData = row;
          } else if (res.data.content.length) {
            this.machineData = res.data.content[0];
          }
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.Performance {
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
  main {
    width: 100%;
    flex-grow: 1;
    background-color: skyblue;
  }
}
</style>
