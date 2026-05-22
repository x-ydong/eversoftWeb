<template>
  <div class="TaskOneTop">
    <!-- 左边标题 -->
    <div class="TaskOneTop_title">监控中心</div>
    <!-- 右边按钮 -->
    <div class="TaskOneTopR">
      <div class="TaskOneTopBut" style="width: 1.28rem; height: 0.47rem">印刷车间</div>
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
        />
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
        />
      </el-select>
      <img src="@/assets/images/ipmProduction/set.png" alt="">
    </div>
  </div>
</template>

<script>
import * as HomeApi from '@/api/ipmProduction/home.js'
import { buttonDataPermission } from '@/utils/permission'
import bus from "@/utils/bus";
export default {
  components: {},
  props: {
    // machineList: {
    //   type: Array,
    //   default: () => []
    // },
    // machineData: {
    //   type: Object,
    //   default: () => {}
    // }
  },
  data() {
    return {
      // 选中工艺类型
      groupType: '',
      // 选择设备
      // eslint-disable-next-line vue/no-dupe-keys
      machineData: {},
      // 工艺类型
      groupTypeList: [
        {
          label: '印前',
          value: 'PREPRESS',
          permissions: 'planpre:begin'
        },
        {
          label: '切纸',
          value: 'CUTTING',
          permissions: 'plancut:begin'
        },
        {
          label: '印刷',
          value: 'PRINT',
          permissions: 'planprint:begin'
        },
        {
          label: '印后',
          value: 'POSTPRINT',
          permissions: 'planafter:begin'
        },
        {
          label: '成型',
          value: 'FORMING',
          permissions: 'molding:begin'
        }
      ],
      // 对应工序下设备
      // eslint-disable-next-line vue/no-dupe-keys
      machineList: []
    }
  },
  watch:{
    "machineData.id": {
      handler(val) {
        if (val) {
          bus.$emit("MachineBox", this.machineData);
        }
      },
      immediate: true,
      deep: true,
    }
  },
  created() {
    this.initGroup()
  },
  methods: {
    // 根据权限过滤工艺类型,获取默认选中设备
    initGroup() {
      this.groupTypeList = buttonDataPermission(
        this.groupTypeList,
        'permissions'
      )
      if (this.groupTypeList.length) {
        const activeGroup = localStorage.getItem(`checkGroup`)
        const row = this.groupTypeList.find(
          (item) => item.value === activeGroup
        )
        if (activeGroup && row) {
          this.groupType = row.value
          this.getMachineList()
        } else {
          this.groupType = this.groupTypeList[0].value
          this.getMachineList()
        }
      }
    },
    // 根据工艺类型获取设备
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType)
      if (res.success) {
        this.machineList = res.data.content
        if (this.machineList.length) {
          const defaultMach = localStorage.getItem(`checkMachId`)
          const row = this.machineList.find((item) => item.id === defaultMach)
          if (row) {
            this.machineData = row
          } else if (res.data.content.length) {
            this.machineData = res.data.content[0]
          }
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-select {
  .el-input {
    .el-input__inner {
      background: #e8eef4;
    }
  }
}
.TaskOneTop {
  width: 100%;
  display: flex;
  background: #fff;
  justify-content: space-between;
  align-items: center;
  padding: 0.12rem 0.2rem;
  box-sizing: border-box;
  margin-bottom: 0.15rem;

  .TaskOneTop_title {
    font-size: 0.3rem;
    font-weight: bold;
    color: #1d2129;
  }

  .TaskOneTopR {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0 0.2rem;

    .TaskOneTopBut {
      font-size: 0.22rem;
      font-weight: bold;
      color: #1d2129;
      padding: 0 !important;
      box-sizing: border-box;
      border-radius: 0.5rem;
      background: #e8eef4;
      margin-left: 0.35rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 0;
      overflow: hidden;
    }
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
</style>
