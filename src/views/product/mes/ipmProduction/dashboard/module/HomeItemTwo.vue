<template>
  <div class="Home_One">
    <div class="HomeSix_top">
      <div class="HomeSix_Item">
        <div class="HomeSix_Item_L">
          <div class="HomeSix_Item_Color"></div>
          <div class="">已打开实时监控</div>
        </div>
        <div class="HomeSix_Item_R">
          {{ MachineData.name }}
        </div>
      </div>
      <div class="HomeSix_Item HomeSix_Item2">
        <div>
          <el-select
            v-model="activeGroupType"
            :disabled="myLock"
            placeholder="请选择工序"
            style="margin-right: 0.15rem; width: 1.65rem"
          >
            <el-option
              v-for="item in GroupTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-select
            v-model="activeMachine"
            :disabled="myLock"
            filterable
            placeholder="请选择设备"
            value-key="id"
            style="width: 3rem"
          >
            <el-option
              v-for="item in MachineList"
              :key="item.id"
              :label="item.name"
              :value="item"
            >
            </el-option>
          </el-select>
        </div>
        <el-button
          :class="myLock ? 'DeviceBut_Suo' : 'DeviceBut'"
          @click="changeLock()"
          >{{ myLock ? "解锁" : "锁定" }}</el-button
        >
      </div>
    </div>
    <!-- 设备图片 -->
    <img
      v-if="MachineData.image"
      :src="MachineData.image"
      style="height: calc(100% - 1rem)"
      alt=""
    />
  </div>
</template>

<script>
export default {
  props: {
    GroupTypeList: {
      type: Array,
      default: () => [],
    },
    GroupType: {
      type: String,
      default: "",
    },
    Lock: {
      type: Boolean,
      default: false,
    },
    MachineData: {
      type: Object,
      default: () => {},
    },
    MachineList: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    myLock: {
      get() {
        return this.Lock;
      },
      set(value) {
        this.$emit("update:Lock", value);
      },
    },
    activeGroupType: {
      get() {
        return this.GroupType;
      },
      set(value) {
        this.$emit("update:GroupType", value);
      },
    },
    activeMachine: {
      get() {
        return this.MachineData;
      },
      set(value) {
        this.$emit("update:MachineData", value);
      },
    },
  },
  data() {
    return {};
  },
  methods: {
    changeLock() {
      if (this.myLock) {
        //解锁
        localStorage.removeItem('checkGroup')
        localStorage.removeItem('checkMachId')
        this.$message.success('解锁成功')
        this.myLock = false
      } else {
        //锁定
        if(this.activeGroupType && this.activeMachine.id){
          localStorage.setItem('checkGroup',this.activeGroupType)
          localStorage.setItem('checkMachId',this.activeMachine.id)
          this.$message.success('锁定成功')
          this.myLock = true
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.Home_One {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-bottom: 0;
  .HomeSix_top {
    display: flex;
    flex-direction: column;
    .HomeSix_Item {
      width: 100%;
      display: flex;
      justify-content: space-between;

      .HomeSix_Item_L {
        display: flex;
        font-size: 0.22rem;
        font-weight: bold;
        color: #1d2129;
        align-items: center;

        .HomeSix_Item_Color {
          width: 0.2rem;
          height: 0.2rem;
          background: #43c814;
          border-radius: 50%;
          margin-right: 0.12rem;
        }
      }

      .HomeSix_Item_R {
        display: flex;
        align-items: center;
        font-size: 0.26rem;
        color: #1d2129;
      }
    }
    .HomeSix_Item2 {
      margin-top: 0.1rem;
      height: 0.38rem;
      > div {
        display: flex;
        align-items: center;
      }
      .el-select {
        ::v-deep .el-input__inner {
          border-radius: 0.04rem;
          border: none;
          padding: 0 0.15rem;
          height: 0.38rem;
          font-size: 0.22rem;
          color: #000;
          line-height: .38rem;
        }
        ::v-deep .el-input__icon {
          width: 0.25rem;
          color: #999;
          font-size: 0.26rem;
          font-weight: bolder;
          line-height: .34rem;
        }
      }

      .DeviceBut {
        width: 1.04rem;
        height: 0.38rem;
        background: #d9d9d9;
        border-radius: 0.08rem;
        padding: 0;
        font-size: 0.22rem;
        color: #1d2129;
        border: 0;
      }

      .DeviceBut_Suo {
        width: 1.04rem;
        height: 0.38rem;
        background: #d9d9d9;
        border-radius: 0.08rem;
        padding: 0;
        font-size: 0.22rem;
        color: #1d2129;
        border: 0;
        opacity: 0.5;
      }
    }
  }
}
</style>
